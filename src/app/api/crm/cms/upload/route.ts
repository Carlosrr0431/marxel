import { NextResponse, type NextRequest } from "next/server";
import { requireCrmSession } from "@/lib/crm/auth";
import { createServiceClient } from "@/lib/supabase/server";
import { PUBLIC_MEDIA_CATALOG } from "@/lib/cms/media-catalog";
import { CMS_MEDIA_BUCKET } from "@/lib/cms/store";
import type { CmsMediaAsset } from "@/lib/cms/schema";

export const dynamic = "force-dynamic";

const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED_MIME: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/avif": "avif",
  "image/svg+xml": "svg",
};

function sanitizeFileSlug(raw: string): string {
  return (
    raw
      .toLowerCase()
      .replace(/\.[^.]+$/, "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9-_]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 48) || "imagen"
  );
}

function hasUnsafeSvg(text: string): boolean {
  return /<script|<foreignobject|<iframe|<embed|<object|javascript:|data:text\/html|\son[a-z]+\s*=/i.test(
    text
  );
}

export async function GET() {
  if (!(await requireCrmSession())) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  let uploaded: CmsMediaAsset[] = [];
  let storageReady = false;

  try {
    const supabase = createServiceClient();
    const { data, error } = await supabase.storage
      .from(CMS_MEDIA_BUCKET)
      .list("uploads", { limit: 200, sortBy: { column: "created_at", order: "desc" } });

    if (!error && Array.isArray(data)) {
      storageReady = true;
      uploaded = data
        .filter((f) => f.name && !f.name.startsWith("."))
        .map((f) => {
          const objectPath = `uploads/${f.name}`;
          const { data: pub } = supabase.storage
            .from(CMS_MEDIA_BUCKET)
            .getPublicUrl(objectPath);
          return {
            name: f.name,
            path: objectPath,
            url: pub.publicUrl,
            category: "uploaded" as const,
            size: typeof f.metadata?.size === "number" ? f.metadata.size : undefined,
            updatedAt: f.updated_at || f.created_at || undefined,
          };
        });
    }
  } catch {
    storageReady = false;
  }

  return NextResponse.json({
    storageReady,
    uploaded,
    catalog: PUBLIC_MEDIA_CATALOG,
  });
}

export async function POST(request: NextRequest) {
  if (!(await requireCrmSession())) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "No se pudo leer el archivo." }, { status: 400 });
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Seleccioná una imagen." }, { status: 400 });
  }

  const ext = ALLOWED_MIME[file.type.toLowerCase()];
  if (!ext) {
    return NextResponse.json(
      { error: "Formato no permitido. Usá JPG, PNG, WebP, AVIF, GIF o SVG." },
      { status: 400 }
    );
  }

  if (file.size <= 0 || file.size > MAX_BYTES) {
    return NextResponse.json(
      { error: "La imagen debe pesar menos de 5 MB." },
      { status: 400 }
    );
  }

  const bytes = await file.arrayBuffer();
  if (ext === "svg") {
    const svgText = new TextDecoder("utf-8", { fatal: false }).decode(bytes);
    if (hasUnsafeSvg(svgText)) {
      return NextResponse.json(
        { error: "El SVG contiene código ejecutable no permitido." },
        { status: 400 }
      );
    }
  }

  const slug = sanitizeFileSlug(file.name);
  const rand = Math.random().toString(36).slice(2, 7);
  const objectPath = `uploads/${Date.now()}-${slug}-${rand}.${ext}`;

  try {
    const supabase = createServiceClient();
    const { error } = await supabase.storage
      .from(CMS_MEDIA_BUCKET)
      .upload(objectPath, bytes, {
        contentType: file.type,
        cacheControl: "31536000",
        upsert: false,
      });

    if (error) {
      return NextResponse.json(
        {
          error:
            /bucket|not found/i.test(error.message)
              ? "El bucket cms-media no existe aún. Ejecutá supabase/landing_cms.sql en Supabase."
              : error.message,
        },
        { status: 500 }
      );
    }

    const { data: pub } = supabase.storage.from(CMS_MEDIA_BUCKET).getPublicUrl(objectPath);
    const asset: CmsMediaAsset = {
      name: `${slug}.${ext}`,
      path: objectPath,
      url: pub.publicUrl,
      category: "uploaded",
      size: file.size,
      updatedAt: new Date().toISOString(),
    };
    return NextResponse.json({ asset });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Error al subir la imagen." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  if (!(await requireCrmSession())) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  let body: { path?: string };
  try {
    body = (await request.json()) as { path?: string };
  } catch {
    return NextResponse.json({ error: "JSON inválido." }, { status: 400 });
  }

  const objectPath = String(body.path || "").trim();
  if (!objectPath.startsWith("uploads/") || objectPath.includes("..")) {
    return NextResponse.json({ error: "Ruta de archivo inválida." }, { status: 400 });
  }

  try {
    const supabase = createServiceClient();
    const { error } = await supabase.storage.from(CMS_MEDIA_BUCKET).remove([objectPath]);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "No se pudo eliminar." },
      { status: 500 }
    );
  }
}
