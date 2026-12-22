import { NextResponse, type NextRequest } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { requireCrmSession } from "@/lib/crm/auth";
import { createServiceClient } from "@/lib/supabase/server";
import { DEFAULT_CMS_CONTENT, cloneCmsContent } from "@/lib/cms/defaults";
import {
  CMS_SECTION_LABELS,
  computeChangedSections,
  type LandingCmsContent,
} from "@/lib/cms/schema";
import {
  CMS_CACHE_TAG,
  CMS_ROW_ID,
  getCmsWorkspace,
  normalizeCmsContent,
} from "@/lib/cms/store";

export const dynamic = "force-dynamic";

function invalidatePublicSite() {
  revalidateTag(CMS_CACHE_TAG, { expire: 0 });
  revalidatePath("/", "layout");
  const paths = [
    "/",
    "/quienes-somos",
    "/companias",
    "/seguros",
    "/salud",
    "/viajero",
    "/contacto",
    "/preguntas-frecuentes",
    "/privacidad",
    "/terminos",
    "/seguro-de-auto",
    "/seguro-de-moto",
    "/seguro-de-hogar",
    "/crm/cms/preview",
  ];
  for (const path of paths) revalidatePath(path);
}

async function readCurrentRow(supabase: ReturnType<typeof createServiceClient>) {
  const { data, error } = await supabase
    .from("landing_cms")
    .select("published_content,draft_content,version")
    .eq("id", CMS_ROW_ID)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data;
}

function summarizeSections(keys: string[]): string {
  if (!keys.length) return "Sin cambios";
  const labels = keys
    .slice(0, 3)
    .map((k) => CMS_SECTION_LABELS[k as keyof LandingCmsContent] || k);
  return keys.length > 3 ? `${labels.join(", ")} +${keys.length - 3}` : labels.join(", ");
}

export async function GET() {
  if (!(await requireCrmSession())) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }
  const workspace = await getCmsWorkspace();
  return NextResponse.json(workspace);
}

export async function PUT(request: NextRequest) {
  if (!(await requireCrmSession())) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  let body: { content?: unknown; mode?: "draft" | "publish"; label?: string };
  try {
    body = (await request.json()) as {
      content?: unknown;
      mode?: "draft" | "publish";
      label?: string;
    };
  } catch {
    return NextResponse.json({ error: "JSON inválido." }, { status: 400 });
  }

  if (!body.content || typeof body.content !== "object") {
    return NextResponse.json({ error: "Falta el contenido a guardar." }, { status: 400 });
  }

  const mode = body.mode === "publish" ? "publish" : "draft";
  const normalized = normalizeCmsContent(body.content);

  try {
    const supabase = createServiceClient();
    const existing = await readCurrentRow(supabase);
    const currentPublished =
      existing?.published_content &&
      Object.keys(existing.published_content as object).length > 0
        ? normalizeCmsContent(existing.published_content)
        : cloneCmsContent(DEFAULT_CMS_CONTENT);
    const prevVersion = Number(existing?.version) || 1;
    const nowIso = new Date().toISOString();

    if (mode === "publish") {
      const changed = computeChangedSections(normalized, currentPublished);
      const nextVersion = existing ? prevVersion + 1 : 1;
      const { error: upsertErr } = await supabase.from("landing_cms").upsert(
        {
          id: CMS_ROW_ID,
          draft_content: normalized,
          published_content: normalized,
          published_at: nowIso,
          published_by: "CRM Admin",
          draft_updated_at: nowIso,
          version: nextVersion,
        },
        { onConflict: "id" }
      );
      if (upsertErr) {
        return NextResponse.json({ error: upsertErr.message }, { status: 500 });
      }

      const revLabel =
        (body.label || "").trim().slice(0, 120) ||
        `Publicación v${nextVersion}${changed.length ? ` · ${summarizeSections(changed)}` : ""}`;

      await supabase.from("landing_cms_revisions").insert({
        cms_id: CMS_ROW_ID,
        version: nextVersion,
        label: revLabel,
        status: "published",
        content: normalized,
        author: "CRM Admin",
        changed_sections: changed,
      });

      invalidatePublicSite();
    } else {
      const { error: upsertErr } = await supabase.from("landing_cms").upsert(
        {
          id: CMS_ROW_ID,
          draft_content: normalized,
          published_content: currentPublished,
          draft_updated_at: nowIso,
          version: prevVersion,
        },
        { onConflict: "id" }
      );
      if (upsertErr) {
        return NextResponse.json({ error: upsertErr.message }, { status: 500 });
      }
      revalidatePath("/crm/cms/preview");
    }

    const workspace = await getCmsWorkspace();
    return NextResponse.json(workspace);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "No se pudo guardar el CMS." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  if (!(await requireCrmSession())) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  let body: {
    action?: "publish" | "discard" | "restore" | "reset" | "import";
    revisionId?: string;
    label?: string;
    content?: unknown;
  };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "JSON inválido." }, { status: 400 });
  }

  const supabase = createServiceClient();
  const nowIso = new Date().toISOString();

  try {
    const existing = await readCurrentRow(supabase);
    const currentPublished =
      existing?.published_content &&
      Object.keys(existing.published_content as object).length > 0
        ? normalizeCmsContent(existing.published_content)
        : cloneCmsContent(DEFAULT_CMS_CONTENT);
    const currentDraft =
      existing?.draft_content && Object.keys(existing.draft_content as object).length > 0
        ? normalizeCmsContent(existing.draft_content)
        : cloneCmsContent(currentPublished);
    const prevVersion = Number(existing?.version) || 1;

    if (body.action === "publish") {
      const changed = computeChangedSections(currentDraft, currentPublished);
      const nextVersion = existing ? prevVersion + 1 : 1;
      const { error } = await supabase.from("landing_cms").upsert(
        {
          id: CMS_ROW_ID,
          draft_content: currentDraft,
          published_content: currentDraft,
          published_at: nowIso,
          published_by: "CRM Admin",
          draft_updated_at: nowIso,
          version: nextVersion,
        },
        { onConflict: "id" }
      );
      if (error) return NextResponse.json({ error: error.message }, { status: 500 });

      await supabase.from("landing_cms_revisions").insert({
        cms_id: CMS_ROW_ID,
        version: nextVersion,
        label:
          (body.label || "").trim().slice(0, 120) ||
          `Publicación v${nextVersion}${changed.length ? ` · ${summarizeSections(changed)}` : ""}`,
        status: "published",
        content: currentDraft,
        author: "CRM Admin",
        changed_sections: changed,
      });

      invalidatePublicSite();
    } else if (body.action === "discard") {
      const { error } = await supabase.from("landing_cms").upsert(
        {
          id: CMS_ROW_ID,
          draft_content: currentPublished,
          published_content: currentPublished,
          draft_updated_at: nowIso,
          version: prevVersion,
        },
        { onConflict: "id" }
      );
      if (error) return NextResponse.json({ error: error.message }, { status: 500 });
      revalidatePath("/crm/cms/preview");
    } else if (body.action === "restore") {
      if (!body.revisionId) {
        return NextResponse.json({ error: "Falta revisionId." }, { status: 400 });
      }
      const { data: rev, error: revErr } = await supabase
        .from("landing_cms_revisions")
        .select("version,label,content")
        .eq("id", body.revisionId)
        .eq("cms_id", CMS_ROW_ID)
        .maybeSingle();
      if (revErr || !rev) {
        return NextResponse.json({ error: "Revisión no encontrada." }, { status: 404 });
      }
      const restored = normalizeCmsContent(rev.content);
      const changed = computeChangedSections(restored, currentPublished);
      const nextVersion = prevVersion + 1;

      const { error } = await supabase.from("landing_cms").upsert(
        {
          id: CMS_ROW_ID,
          draft_content: restored,
          published_content: currentPublished,
          draft_updated_at: nowIso,
          version: prevVersion,
        },
        { onConflict: "id" }
      );
      if (error) return NextResponse.json({ error: error.message }, { status: 500 });

      await supabase.from("landing_cms_revisions").insert({
        cms_id: CMS_ROW_ID,
        version: nextVersion,
        label: `Restaurado borrador desde v${rev.version}`,
        status: "restored",
        content: restored,
        author: "CRM Admin",
        changed_sections: changed,
      });
      revalidatePath("/crm/cms/preview");
    } else if (body.action === "reset") {
      const defaults = cloneCmsContent(DEFAULT_CMS_CONTENT);
      const { error } = await supabase.from("landing_cms").upsert(
        {
          id: CMS_ROW_ID,
          draft_content: defaults,
          published_content: currentPublished,
          draft_updated_at: nowIso,
          version: prevVersion,
        },
        { onConflict: "id" }
      );
      if (error) return NextResponse.json({ error: error.message }, { status: 500 });
      revalidatePath("/crm/cms/preview");
    } else if (body.action === "import") {
      if (!body.content || typeof body.content !== "object") {
        return NextResponse.json({ error: "Archivo JSON inválido." }, { status: 400 });
      }
      const imported = normalizeCmsContent(body.content);
      const { error } = await supabase.from("landing_cms").upsert(
        {
          id: CMS_ROW_ID,
          draft_content: imported,
          published_content: currentPublished,
          draft_updated_at: nowIso,
          version: prevVersion,
        },
        { onConflict: "id" }
      );
      if (error) return NextResponse.json({ error: error.message }, { status: 500 });
      revalidatePath("/crm/cms/preview");
    } else {
      return NextResponse.json({ error: "Acción inválida." }, { status: 400 });
    }

    const workspace = await getCmsWorkspace();
    return NextResponse.json(workspace);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "No se pudo ejecutar la acción." },
      { status: 500 }
    );
  }
}
