"use client";

import { useEffect, useRef, useState } from "react";
import type { CmsMediaAsset } from "@/lib/cms/schema";

function formatBytes(bytes?: number) {
  if (!bytes) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function CmsMediaLibrary({
  onSelect,
  onClose,
  inline = false,
  onNotify,
}: {
  onSelect?: (url: string) => void;
  onClose?: () => void;
  inline?: boolean;
  onNotify?: (msg: string, tone?: "ok" | "error") => void;
}) {
  const [tab, setTab] = useState<"all" | "uploaded" | "public">("all");
  const [query, setQuery] = useState("");
  const [uploaded, setUploaded] = useState<CmsMediaAsset[]>([]);
  const [catalog, setCatalog] = useState<CmsMediaAsset[]>([]);
  const [storageReady, setStorageReady] = useState(true);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [dragOver, setDragOver] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/crm/cms/upload", { cache: "no-store" })
      .then(async (res) => {
        const data = (await res.json()) as {
          uploaded?: CmsMediaAsset[];
          catalog?: CmsMediaAsset[];
          storageReady?: boolean;
          error?: string;
        };
        if (!res.ok) throw new Error(data.error || "No se pudo cargar la biblioteca.");
        if (!active) return;
        setUploaded(data.uploaded || []);
        setCatalog(data.catalog || []);
        setStorageReady(Boolean(data.storageReady));
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Error cargando imágenes.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function uploadFile(file: File) {
    setUploading(true);
    setError("");
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/crm/cms/upload", { method: "POST", body: formData });
      const data = (await res.json()) as { asset?: CmsMediaAsset; error?: string };
      if (!res.ok || !data.asset) throw new Error(data.error || "No se pudo subir.");
      setUploaded((prev) => [data.asset!, ...prev]);
      setStorageReady(true);
      onNotify?.("Imagen subida correctamente.", "ok");
      if (onSelect && !inline) {
        onSelect(data.asset.url);
        onClose?.();
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Error al subir la imagen.";
      setError(msg);
      onNotify?.(msg, "error");
    } finally {
      setUploading(false);
    }
  }

  async function deleteAsset(asset: CmsMediaAsset) {
    if (asset.category !== "uploaded") return;
    if (!window.confirm(`¿Eliminar "${asset.name}" de Supabase Storage?`)) return;
    try {
      const res = await fetch("/api/crm/cms/upload", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ path: asset.path }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || "No se pudo eliminar.");
      setUploaded((prev) => prev.filter((item) => item.path !== asset.path));
      onNotify?.("Imagen eliminada.", "ok");
    } catch (err) {
      onNotify?.(err instanceof Error ? err.message : "Error al eliminar.", "error");
    }
  }

  const allAssets =
    tab === "uploaded"
      ? uploaded
      : tab === "public"
        ? catalog
        : [...uploaded, ...catalog];

  const filtered = allAssets.filter((item) =>
    `${item.name} ${item.url}`.toLowerCase().includes(query.trim().toLowerCase())
  );

  const body = (
    <div className={inline ? "space-y-4" : "flex max-h-[82vh] flex-col gap-4"}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-display text-lg font-semibold text-navy">Biblioteca de Medios</h3>
          <p className="text-xs text-muted">
            Subí nuevas imágenes (JPG, PNG, WebP, SVG · máx. 5 MB) o elegí assets del sitio.
          </p>
        </div>
        {onClose ? (
          <button type="button" onClick={onClose} className="cms-mini-btn">
            Cerrar ×
          </button>
        ) : null}
      </div>

      {/* Drop zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          const file = e.dataTransfer.files?.[0];
          if (file) void uploadFile(file);
        }}
        className={`flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed px-4 py-6 text-center transition ${
          dragOver
            ? "border-[var(--teal)] bg-aqua/60"
            : "border-line bg-[#f9f9fd] hover:border-navy/30"
        }`}
      >
        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif,image/avif,image/svg+xml"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void uploadFile(file);
            e.target.value = "";
          }}
        />
        <p className="text-sm font-semibold text-navy">
          {uploading ? "Subiendo imagen a Supabase Storage…" : "Arrastrá una imagen acá o hacé clic"}
        </p>
        <button
          type="button"
          disabled={uploading}
          onClick={() => fileRef.current?.click()}
          className="cms-mini-btn cms-mini-btn--primary"
        >
          {uploading ? "Subiendo…" : "Subir archivo"}
        </button>
        {!storageReady ? (
          <p className="max-w-md text-[11px] text-amber-700">
            El bucket <code>cms-media</code> aún no está activo en Supabase. Ejecutá{" "}
            <code>supabase/landing_cms.sql</code> para habilitar subidas en la nube. Mientras tanto podés usar el catálogo local.
          </p>
        ) : null}
      </div>

      {error ? (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
          {error}
        </div>
      ) : null}

      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            ["all", `Todas (${uploaded.length + catalog.length})`],
            ["uploaded", `Subidas (${uploaded.length})`],
            ["public", `Catálogo (${catalog.length})`],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
              tab === key
                ? "bg-navy text-white"
                : "border border-line bg-white text-muted hover:text-navy"
            }`}
          >
            {label}
          </button>
        ))}
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar imagen…"
          className="cms-input ml-auto !w-full !py-1.5 !text-xs sm:!w-52"
        />
      </div>

      <div className={inline ? "grid grid-cols-2 gap-3 sm:grid-cols-3" : "grid grid-cols-2 gap-3 overflow-y-auto pr-1 sm:grid-cols-4"}>
        {loading ? (
          <p className="col-span-full py-8 text-center text-xs text-muted">Cargando imágenes…</p>
        ) : filtered.length === 0 ? (
          <p className="col-span-full py-8 text-center text-xs text-muted">
            No encontramos imágenes con ese filtro.
          </p>
        ) : (
          filtered.map((asset) => (
            <div
              key={`${asset.category}-${asset.path}`}
              className="group overflow-hidden rounded-xl border border-line/80 bg-white transition hover:border-[var(--teal)] hover:shadow-md"
            >
              <div className="relative flex h-24 items-center justify-center bg-[repeating-conic-gradient(#f1f1f7_0%_25%,#fff_0%_50%)_50%/14px_14px] p-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={asset.url}
                  alt={asset.name}
                  className="max-h-full max-w-full object-contain"
                />
                <span className="absolute left-1.5 top-1.5 rounded-full bg-white/90 px-1.5 py-0.5 text-[9px] font-bold uppercase text-navy shadow-xs">
                  {asset.category === "uploaded" ? "Cloud" : "Site"}
                </span>
              </div>
              <div className="space-y-1.5 p-2">
                <p className="truncate text-[11px] font-semibold text-navy" title={asset.name}>
                  {asset.name}
                </p>
                {asset.size ? (
                  <p className="text-[10px] text-muted">{formatBytes(asset.size)}</p>
                ) : null}
                <div className="flex flex-wrap gap-1">
                  {onSelect ? (
                    <button
                      type="button"
                      className="cms-mini-btn cms-mini-btn--primary !px-2 !py-1 !text-[10px]"
                      onClick={() => {
                        onSelect(asset.url);
                        onClose?.();
                      }}
                    >
                      Usar
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="cms-mini-btn !px-2 !py-1 !text-[10px]"
                      onClick={async () => {
                        await navigator.clipboard.writeText(asset.url);
                        onNotify?.("URL copiada al portapapeles.", "ok");
                      }}
                    >
                      Copiar URL
                    </button>
                  )}
                  {asset.category === "uploaded" ? (
                    <button
                      type="button"
                      className="cms-mini-btn !border-rose-200 !px-2 !py-1 !text-[10px] !text-rose-600"
                      onClick={() => void deleteAsset(asset)}
                    >
                      Borrar
                    </button>
                  ) : null}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );

  if (inline) return body;

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-navy-deep/55 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Biblioteca de medios"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div className="w-full max-w-3xl rounded-2xl border border-line bg-white p-5 shadow-2xl">
        {body}
      </div>
    </div>
  );
}
