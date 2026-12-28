import { NextResponse, type NextRequest } from "next/server";
import { cookies } from "next/headers";
import {
  getAgenteWebhookUrl,
  getMarxenLinePhone,
  getWhatsmeowAgentCode,
  getWhatsmeowApiKey,
  getWhatsmeowWebhookSecret,
} from "@/lib/whatsmeow/config";
import {
  configureWhatsmeowWebhook,
  connectWhatsmeowSession,
  disconnectWhatsmeowSession,
  extractWhatsmeowQr,
  fetchWhatsmeowQrPng,
  fetchWhatsmeowStatus,
  logoutWhatsmeowSession,
} from "@/lib/whatsmeow/client";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

function expectedSession() {
  const password = (process.env.CRM_PASSWORD || "").trim();
  if (!password) return null;
  return Buffer.from(`marxel:${password}`).toString("base64url");
}

async function requireCrm() {
  const store = await cookies();
  const expected = expectedSession();
  const session = store.get("marxel_crm_session")?.value;
  return Boolean(expected && session === expected);
}

function normalizeStatus(raw: unknown) {
  const v = String(raw || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "_");
  if (!v) return "unknown";
  if (v === "needscan" || v === "qr" || v === "waiting_qr") return "need_scan";
  if (v === "loggedout") return "logged_out";
  return v;
}

function isConnected(statusData: Record<string, unknown> | null) {
  if (!statusData) return false;
  if (statusData.connected === true) return true;
  return normalizeStatus(statusData.status) === "connected";
}

async function getSnapshot({ ensureWebhook = false } = {}) {
  const agentCode = getWhatsmeowAgentCode();
  const phone = getMarxenLinePhone();
  const webhookUrl = getAgenteWebhookUrl();
  const label = `MARXEN · ${phone.replace(/^549/, "") || "3875724473"}`;

  if (!getWhatsmeowApiKey()) {
    return {
      ok: false,
      error: "Falta WHATSMEOW_API_KEY en el entorno.",
      agentCode,
      phone,
      label,
      webhookUrl,
      status: "disconnected",
      connected: false,
      hasQr: false,
    };
  }

  try {
    const statusData = await fetchWhatsmeowStatus(agentCode);
    const connected = isConnected(statusData);
    let status = normalizeStatus(connected ? "connected" : statusData?.status || "disconnected");
    if (!connected && (status === "need_scan" || status === "unknown" || status === "connecting")) {
      status = "disconnected";
    }
    if (ensureWebhook) {
      const current = String(statusData?.webhook_url || "").replace(/\/+$/, "");
      if (!current || current !== webhookUrl.replace(/\/+$/, "")) {
        await configureWhatsmeowWebhook(agentCode, webhookUrl, getWhatsmeowWebhookSecret()).catch(
          () => null
        );
      }
    }
    return {
      ok: true,
      agentCode,
      phone,
      label,
      webhookUrl,
      status,
      connected,
      hasQr: false,
      livePhone: statusData?.phone ? String(statusData.phone) : null,
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "status_error",
      agentCode,
      phone,
      label,
      webhookUrl,
      status: "disconnected",
      connected: false,
      hasQr: false,
    };
  }
}

async function waitForQr(agentCode: string) {
  for (let i = 0; i < 12; i += 1) {
    const png = await fetchWhatsmeowQrPng(agentCode);
    if (png) return true;
    await new Promise((r) => setTimeout(r, 700));
  }
  return false;
}

export async function GET() {
  if (!(await requireCrm())) {
    return NextResponse.json({ ok: false, error: "No autorizado" }, { status: 401 });
  }
  const snapshot = await getSnapshot();
  return NextResponse.json(snapshot);
}

export async function POST(request: NextRequest) {
  if (!(await requireCrm())) {
    return NextResponse.json({ ok: false, error: "No autorizado" }, { status: 401 });
  }

  const body = await request.json().catch(() => ({}));
  const action = String((body as { action?: string }).action || "connect")
    .trim()
    .toLowerCase();
  const agentCode = getWhatsmeowAgentCode();
  const webhookUrl = getAgenteWebhookUrl();
  const secret = getWhatsmeowWebhookSecret();

  try {
    if (action === "reset" || action === "logout" || action === "disconnect") {
      await logoutWhatsmeowSession(agentCode).catch(() => null);
      await new Promise((r) => setTimeout(r, 350));
      await disconnectWhatsmeowSession(agentCode).catch(() => null);
      await new Promise((r) => setTimeout(r, 250));
      const snapshot = await getSnapshot();
      return NextResponse.json({
        ...snapshot,
        ok: true,
        reset: true,
        hasQr: false,
        status: snapshot.connected ? snapshot.status : "disconnected",
      });
    }

    const forceNewQr = action === "refresh-qr";
    if (forceNewQr) {
      await disconnectWhatsmeowSession(agentCode).catch(() => null);
      await new Promise((r) => setTimeout(r, 400));
    }

    await configureWhatsmeowWebhook(agentCode, webhookUrl, secret);
    const connectResult = await connectWhatsmeowSession(agentCode, webhookUrl);
    if (!connectResult.ok && connectResult.data?.success === false) {
      return NextResponse.json(
        { ok: false, error: String(connectResult.data?.message || "connect_failed") },
        { status: 400 }
      );
    }

    const fromConnect = extractWhatsmeowQr(connectResult.data) || "";
    const hasQr =
      fromConnect.startsWith("data:image") || (await waitForQr(agentCode));
    if (forceNewQr && !hasQr) {
      return NextResponse.json(
        { ok: false, error: "No se pudo regenerar el QR. Intentá de nuevo." },
        { status: 400 }
      );
    }

    const snapshot = await getSnapshot();
    return NextResponse.json({
      ...snapshot,
      hasQr,
      status: snapshot.connected ? snapshot.status : hasQr ? "need_scan" : snapshot.status,
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Error interno" },
      { status: 500 }
    );
  }
}
