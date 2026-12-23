"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { DEFAULT_CMS_CONTENT, cloneCmsContent } from "@/lib/cms/defaults";
import {
  CMS_PREVIEW_MESSAGE,
  CMS_PREVIEW_READY,
  CMS_SECTION_LABELS,
  CMS_SELECT_MESSAGE,
  CMS_SETUP_SQL,
  computeChangedSections,
  type CmsTopKey,
  type CmsWorkspacePayload,
  type LandingCmsContent,
} from "@/lib/cms/schema";
import {
  CompaniasPanel,
  CtaBandPanel,
  FooterPanel,
  HeaderPanel,
  HeroPanel,
  HomeSectionsPanel,
  PillarsPanel,
  ProductorPanel,
  SegurosPanel,
  SitePanel,
  ThemePanel,
} from "@/components/crm/cms/CmsCorePanels";
import {
  CustomSectionsPanel,
  FaqsPanel,
  PagesPanel,
  SeoPanel,
} from "@/components/crm/cms/CmsAdvancedPanels";
import { CmsMediaLibrary } from "@/components/crm/cms/CmsMediaModal";

type PanelId = CmsTopKey | "media";
type ViewMode = "split" | "editor" | "preview";
type ViewportSize = "desktop" | "tablet" | "mobile";

const NAV_GROUPS: {
  label: string;
  items: { id: PanelId; title: string; subtitle: string; icon: string }[];
}[] = [
  {
    label: "Estructura y diseño",
    items: [
      { id: "homeSections", title: "Orden de secciones", subtitle: "Reordenar y visibilidad", icon: "⇅" },
      { id: "site", title: "Identidad y contacto", subtitle: "Marca, WA, redes, anuncio", icon: "✦" },
      { id: "theme", title: "Tema y colores", subtitle: "Presets y paleta CSS", icon: "◐" },
      { id: "header", title: "Header y menú", subtitle: "Links y botón CTA", icon: "▤" },
      { id: "footer", title: "Footer y legal", subtitle: "Baja, links, cookies", icon: "⬓" },
    ],
  },
  {
    label: "Contenido de la landing",
    items: [
      { id: "hero", title: "Hero y cotizador", subtitle: "Titular, imagen, badges", icon: "★" },
      { id: "companias", title: "Compañías", subtitle: "Marquesina y perfiles", icon: "◈" },
      { id: "productor", title: "Productor", subtitle: "Foto, matrícula, bio", icon: "◎" },
      { id: "pillars", title: "Qué hacemos", subtitle: "Tarjetas principales", icon: "◫" },
      { id: "seguros", title: "Coberturas", subtitle: "Catálogo de seguros", icon: "⬡" },
      { id: "ctaBand", title: "Banda CTA", subtitle: "Cotización y beneficios", icon: "➜" },
      { id: "faqs", title: "Preguntas frecuentes", subtitle: "Home y subpáginas", icon: "?" },
    ],
  },
  {
    label: "Bloques y crecimiento",
    items: [
      { id: "customSections", title: "Bloques dinámicos", subtitle: "KPIs, testimonios, banners", icon: "+" },
      { id: "pages", title: "Páginas internas", subtitle: "Salud, viajero, auto, legal", icon: "◰" },
      { id: "seo", title: "SEO y metadatos", subtitle: "Google SERP y redes", icon: "⌕" },
      { id: "media", title: "Medios", subtitle: "Imágenes y uploads", icon: "▣" },
    ],
  },
];

const VIEWPORT_WIDTHS: Record<ViewportSize, number> = {
  desktop: 1280,
  tablet: 768,
  mobile: 390,
};

function formatDateTime(iso: string | null) {
  if (!iso) return "Nunca";
  try {
    return new Date(iso).toLocaleString("es-AR", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

export function CmsStudio({ initial }: { initial: CmsWorkspacePayload }) {
  const [workspace, setWorkspace] = useState<CmsWorkspacePayload>(initial);
  const [draft, setDraft] = useState<LandingCmsContent>(initial.draft);
  const [past, setPast] = useState<LandingCmsContent[]>([]);
  const [future, setFuture] = useState<LandingCmsContent[]>([]);
  const [activePanel, setActivePanel] = useState<PanelId>("hero");
  const [viewMode, setViewMode] = useState<ViewMode>("split");
  const [viewport, setViewport] = useState<ViewportSize>("desktop");
  const [selectMode, setSelectMode] = useState(true);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [mediaCallback, setMediaCallback] = useState<((url: string) => void) | null>(null);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [publishOpen, setPublishOpen] = useState(false);
  const [publishLabel, setPublishLabel] = useState("");
  const [toolsOpen, setToolsOpen] = useState(false);
  const [sqlOpen, setSqlOpen] = useState(false);
  const [quickOpen, setQuickOpen] = useState(false);
  const [quickQuery, setQuickQuery] = useState("");
  const [toast, setToast] = useState<{ text: string; tone: "ok" | "error" } | null>(null);
  const [previewReady, setPreviewReady] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [stageSize, setStageSize] = useState<{ w: number; h: number }>({ w: 0, h: 0 });
  const importInputRef = useRef<HTMLInputElement>(null);
  const toastTimer = useRef<number | null>(null);

  const notify = useCallback((text: string, tone: "ok" | "error" = "ok") => {
    setToast({ text, tone });
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 3200);
  }, []);

  const isDirtyLocal = useMemo(
    () => JSON.stringify(draft) !== JSON.stringify(workspace.draft),
    [draft, workspace.draft]
  );

  const changedVsPublished = useMemo(
    () => computeChangedSections(draft, workspace.published),
    [draft, workspace.published]
  );

  const changedSet = useMemo(() => new Set<string>(changedVsPublished), [changedVsPublished]);

  const applyEdit = useCallback(
    (next: LandingCmsContent) => {
      setPast((prev) => [...prev.slice(-24), draft]);
      setFuture([]);
      setDraft(next);
    },
    [draft]
  );

  const undo = useCallback(() => {
    setPast((prev) => {
      if (!prev.length) return prev;
      const previous = prev[prev.length - 1];
      setFuture((f) => [draft, ...f.slice(0, 24)]);
      setDraft(previous);
      return prev.slice(0, -1);
    });
  }, [draft]);

  const redo = useCallback(() => {
    setFuture((prev) => {
      if (!prev.length) return prev;
      const next = prev[0];
      setPast((p) => [...p.slice(-24), draft]);
      setDraft(next);
      return prev.slice(1);
    });
  }, [draft]);

  const pushPreview = useCallback(
    (nextContent: LandingCmsContent, nextSelectMode: boolean) => {
      const win = iframeRef.current?.contentWindow;
      if (!win) return;
      win.postMessage(
        { type: CMS_PREVIEW_MESSAGE, content: nextContent, selectMode: nextSelectMode },
        window.location.origin
      );
    },
    []
  );

  useEffect(() => {
    if (previewReady) pushPreview(draft, selectMode);
  }, [draft, selectMode, previewReady, pushPreview]);

  useEffect(() => {
    function onMessage(event: MessageEvent) {
      if (event.origin !== window.location.origin) return;
      const data = event.data as { type?: string; sectionKey?: string };
      if (data?.type === CMS_PREVIEW_READY) {
        setPreviewReady(true);
        pushPreview(draft, selectMode);
      }
      if (data?.type === CMS_SELECT_MESSAGE && data.sectionKey) {
        const key = data.sectionKey.startsWith("custom:")
          ? "customSections"
          : (data.sectionKey as PanelId);
        setActivePanel(key);
        if (viewMode === "preview") setViewMode("split");
      }
    }
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [draft, selectMode, pushPreview, viewMode]);

  useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const update = () => {
      const rect = el.getBoundingClientRect();
      setStageSize({ w: Math.max(0, rect.width - 24), h: Math.max(0, rect.height - 24) });
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [viewMode]);

  const targetWidth = VIEWPORT_WIDTHS[viewport];
  const previewScale =
    stageSize.w > 0 ? Math.min(1, stageSize.w / targetWidth) : 1;
  const scaledHeight =
    stageSize.h > 0 ? Math.max(520, Math.round(stageSize.h / previewScale)) : 800;

  useEffect(() => {
    function onBeforeUnload(event: BeforeUnloadEvent) {
      if (!isDirtyLocal) return;
      event.preventDefault();
      event.returnValue = "";
    }
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [isDirtyLocal]);

  const saveDraft = useCallback(async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/crm/cms", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: draft, mode: "draft" }),
      });
      const data = (await res.json()) as CmsWorkspacePayload & { error?: string };
      if (!res.ok) throw new Error(data.error || "No se pudo guardar el borrador.");
      setWorkspace(data);
      setDraft(data.draft);
      notify("Borrador guardado.", "ok");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Error al guardar.", "error");
    } finally {
      setSaving(false);
    }
  }, [draft, notify]);

  const publishNow = useCallback(async () => {
    setPublishing(true);
    try {
      const res = await fetch("/api/crm/cms", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content: draft,
          mode: "publish",
          label: publishLabel.trim() || undefined,
        }),
      });
      const data = (await res.json()) as CmsWorkspacePayload & { error?: string };
      if (!res.ok) throw new Error(data.error || "No se pudo publicar.");
      setWorkspace(data);
      setDraft(data.draft);
      setPublishLabel("");
      setPublishOpen(false);
      notify("¡Cambios publicados en la landing en vivo!", "ok");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Error al publicar.", "error");
    } finally {
      setPublishing(false);
    }
  }, [draft, publishLabel, notify]);

  const runAction = useCallback(
    async (
      payload: {
        action: "discard" | "restore" | "reset" | "import";
        revisionId?: string;
        content?: unknown;
      },
      okMsg: string
    ) => {
      setSaving(true);
      try {
        const res = await fetch("/api/crm/cms", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = (await res.json()) as CmsWorkspacePayload & { error?: string };
        if (!res.ok) throw new Error(data.error || "No se pudo completar.");
        setWorkspace(data);
        setDraft(data.draft);
        setPast([]);
        setFuture([]);
        setHistoryOpen(false);
        setToolsOpen(false);
        notify(okMsg, "ok");
      } catch (err) {
        notify(err instanceof Error ? err.message : "Error.", "error");
      } finally {
        setSaving(false);
      }
    },
    [notify]
  );

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key.toLowerCase() === "s") {
        e.preventDefault();
        if (!saving && !publishing) void saveDraft();
      } else if (mod && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setQuickOpen((v) => !v);
      } else if (mod && e.key.toLowerCase() === "z" && !e.shiftKey) {
        const tag = (e.target as HTMLElement)?.tagName;
        if (tag === "INPUT" || tag === "TEXTAREA") return;
        e.preventDefault();
        undo();
      } else if (mod && (e.key.toLowerCase() === "y" || (e.key.toLowerCase() === "z" && e.shiftKey))) {
        const tag = (e.target as HTMLElement)?.tagName;
        if (tag === "INPUT" || tag === "TEXTAREA") return;
        e.preventDefault();
        redo();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [saveDraft, saving, publishing, undo, redo]);

  function exportJson() {
    const blob = new Blob([JSON.stringify(draft, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `marxen-cms-v${workspace.version}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setToolsOpen(false);
    notify("JSON exportado.", "ok");
  }

  function handleImportFile(file: File) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || "{}"));
        if (workspace.tableReady) {
          void runAction({ action: "import", content: parsed }, "Contenido importado al borrador.");
        } else {
          applyEdit(parsed as LandingCmsContent);
          setToolsOpen(false);
          notify("JSON cargado en el editor (pendiente de SQL).", "ok");
        }
      } catch {
        notify("El archivo no es un JSON válido.", "error");
      }
    };
    reader.readAsText(file);
  }

  const allNavItems = useMemo(() => NAV_GROUPS.flatMap((g) => g.items), []);
  const quickMatches = allNavItems.filter((item) =>
    `${item.title} ${item.subtitle}`.toLowerCase().includes(quickQuery.trim().toLowerCase())
  );

  const commonProps = {
    content: draft,
    onChange: applyEdit,
    onOpenMedia: (cb: (url: string) => void) => setMediaCallback(() => cb),
    onJumpSection: (panel: string) => setActivePanel(panel as PanelId),
  };

  const renderActivePanel = () => {
    switch (activePanel) {
      case "homeSections":
        return <HomeSectionsPanel {...commonProps} />;
      case "site":
        return <SitePanel {...commonProps} />;
      case "theme":
        return <ThemePanel {...commonProps} />;
      case "header":
        return <HeaderPanel {...commonProps} />;
      case "hero":
        return <HeroPanel {...commonProps} />;
      case "companias":
        return <CompaniasPanel {...commonProps} />;
      case "productor":
        return <ProductorPanel {...commonProps} />;
      case "pillars":
        return <PillarsPanel {...commonProps} />;
      case "seguros":
        return <SegurosPanel {...commonProps} />;
      case "ctaBand":
        return <CtaBandPanel {...commonProps} />;
      case "faqs":
        return <FaqsPanel {...commonProps} />;
      case "footer":
        return <FooterPanel {...commonProps} />;
      case "customSections":
        return <CustomSectionsPanel {...commonProps} />;
      case "pages":
        return <PagesPanel {...commonProps} />;
      case "seo":
        return <SeoPanel {...commonProps} />;
      case "media":
        return <CmsMediaLibrary inline onNotify={notify} />;
      default:
        return <HeroPanel {...commonProps} />;
    }
  };

  return (
    <div className="cms-studio">
      {/* Top command bar */}
      <header className="cms-topbar">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-navy to-teal text-sm font-bold text-white shadow-sm">
            CM
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="truncate font-display text-sm font-bold text-navy sm:text-base">
                CMS Landing
              </h1>
              <span className="hidden rounded-full bg-mist px-2 py-0.5 font-mono text-[10px] font-bold text-navy sm:inline-block">
                v{workspace.version}
              </span>
              {!workspace.tableReady ? (
                <button
                  type="button"
                  onClick={() => setSqlOpen(true)}
                  className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-bold text-amber-800 hover:bg-amber-200"
                >
                  Activar SQL
                </button>
              ) : changedVsPublished.length > 0 ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                  <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                  {changedVsPublished.length} sin publicar
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  Publicado
                </span>
              )}
            </div>
            <p className="hidden truncate text-[11px] text-muted sm:block">
              Última publicación: {formatDateTime(workspace.publishedAt)}
              {isDirtyLocal ? " · Cambios locales sin guardar" : ""}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => setQuickOpen(true)}
            className="hidden items-center gap-1.5 rounded-xl border border-line bg-white px-2.5 py-1.5 text-xs font-medium text-muted transition hover:border-navy/30 hover:text-navy xl:flex"
          >
            <span>Buscar…</span>
            <kbd className="rounded bg-mist px-1.5 py-0.5 font-mono text-[10px] text-navy">Ctrl K</kbd>
          </button>

          {/* Undo / Redo */}
          <div className="hidden items-center overflow-hidden rounded-xl border border-line bg-white sm:flex">
            <button
              type="button"
              disabled={!past.length}
              onClick={undo}
              title="Deshacer (Ctrl+Z)"
              className="px-2.5 py-1.5 text-xs text-navy hover:bg-mist disabled:opacity-35"
            >
              ↶
            </button>
            <button
              type="button"
              disabled={!future.length}
              onClick={redo}
              title="Rehacer (Ctrl+Shift+Z)"
              className="border-l border-line px-2.5 py-1.5 text-xs text-navy hover:bg-mist disabled:opacity-35"
            >
              ↷
            </button>
          </div>

          {/* View mode */}
          <div className="hidden items-center rounded-xl border border-line bg-[#f4f4fa] p-0.5 md:flex">
            {(
              [
                ["editor", "Editor"],
                ["split", "Dividido"],
                ["preview", "Vista previa"],
              ] as const
            ).map(([m, label]) => (
              <button
                key={m}
                type="button"
                onClick={() => setViewMode(m)}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                  viewMode === m ? "bg-white text-navy shadow-xs" : "text-muted hover:text-navy"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setHistoryOpen(true)}
            className="cms-mini-btn"
            title="Historial de versiones"
          >
            Historial
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => setToolsOpen((v) => !v)}
              className="cms-mini-btn"
              aria-expanded={toolsOpen}
            >
              Más ▾
            </button>
            {toolsOpen ? (
              <div className="absolute right-0 top-10 z-50 w-56 rounded-2xl border border-line bg-white p-1.5 shadow-xl">
                <a
                  href="/crm/cms/preview"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block rounded-xl px-3 py-2 text-xs font-medium text-navy hover:bg-mist"
                  onClick={() => setToolsOpen(false)}
                >
                  Abrir borrador en pestaña ↗
                </a>
                <a
                  href="/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block rounded-xl px-3 py-2 text-xs font-medium text-navy hover:bg-mist"
                  onClick={() => setToolsOpen(false)}
                >
                  Ver landing en vivo ↗
                </a>
                <button
                  type="button"
                  onClick={exportJson}
                  className="block w-full rounded-xl px-3 py-2 text-left text-xs font-medium text-navy hover:bg-mist"
                >
                  Exportar JSON
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setToolsOpen(false);
                    importInputRef.current?.click();
                  }}
                  className="block w-full rounded-xl px-3 py-2 text-left text-xs font-medium text-navy hover:bg-mist"
                >
                  Importar JSON
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setToolsOpen(false);
                    setSqlOpen(true);
                  }}
                  className="block w-full rounded-xl px-3 py-2 text-left text-xs font-medium text-navy hover:bg-mist"
                >
                  Ver script SQL Supabase
                </button>
                <div className="my-1 border-t border-line/70" />
                <button
                  type="button"
                  onClick={() => {
                    if (!window.confirm("¿Descartar el borrador y volver a lo que está publicado hoy?")) return;
                    if (workspace.tableReady) {
                      void runAction({ action: "discard" }, "Borrador descartado.");
                    } else {
                      setDraft(cloneCmsContent(workspace.published));
                      setToolsOpen(false);
                    }
                  }}
                  className="block w-full rounded-xl px-3 py-2 text-left text-xs font-medium text-amber-700 hover:bg-amber-50"
                >
                  Descartar cambios
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!window.confirm("¿Restaurar todo el borrador a los textos originales de fábrica?")) return;
                    if (workspace.tableReady) {
                      void runAction({ action: "reset" }, "Borrador restablecido a valores originales.");
                    } else {
                      applyEdit(cloneCmsContent(DEFAULT_CMS_CONTENT));
                      setToolsOpen(false);
                    }
                  }}
                  className="block w-full rounded-xl px-3 py-2 text-left text-xs font-medium text-rose-600 hover:bg-rose-50"
                >
                  Restaurar originales
                </button>
              </div>
            ) : null}
          </div>

          <input
            ref={importInputRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleImportFile(file);
              e.target.value = "";
            }}
          />

          <button
            type="button"
            disabled={saving || publishing}
            onClick={() => void saveDraft()}
            className="crm-btn crm-btn-ghost !min-h-9 !px-3 !py-1.5 !text-xs"
          >
            {saving ? "Guardando…" : "Guardar"}
          </button>

          <button
            type="button"
            disabled={saving || publishing}
            onClick={() => setPublishOpen(true)}
            className="crm-btn crm-btn-primary !min-h-9 !px-3.5 !py-1.5 !text-xs"
          >
            {publishing ? "Publicando…" : "Publicar"}
          </button>
        </div>
      </header>

      {/* SQL Warning Banner */}
      {!workspace.tableReady && workspace.warning ? (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-200 bg-amber-50 px-4 py-2 text-xs text-amber-900">
          <span>
            <strong>Modo local de vista previa:</strong> {workspace.warning}
          </span>
          <button
            type="button"
            onClick={() => setSqlOpen(true)}
            className="rounded-lg bg-amber-600 px-3 py-1 font-semibold text-white hover:bg-amber-700"
          >
            Copiar SQL de instalación
          </button>
        </div>
      ) : null}

      {/* Main split workspace */}
      <div className={`cms-workspace cms-workspace--${viewMode}`}>
        {/* Section Navigator */}
        {viewMode !== "preview" ? (
          <nav className="cms-nav" aria-label="Secciones del CMS">
            {NAV_GROUPS.map((group) => (
              <div key={group.label} className="space-y-1">
                <p className="px-2.5 pt-2 text-[10px] font-bold uppercase tracking-[0.16em] text-muted">
                  {group.label}
                </p>
                {group.items.map((item) => {
                  const active = activePanel === item.id;
                  const modified = changedSet.has(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActivePanel(item.id)}
                      className={`cms-nav-item ${active ? "is-active" : ""}`}
                    >
                      <span className="cms-nav-item__icon" aria-hidden>
                        {item.icon}
                      </span>
                      <span className="min-w-0 flex-1 text-left">
                        <span className="flex items-center gap-1.5">
                          <span className="truncate text-xs font-semibold">{item.title}</span>
                          {modified ? (
                            <span
                              className="h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400"
                              title="Modificado respecto a lo publicado"
                            />
                          ) : null}
                        </span>
                        <span className="block truncate text-[10px] opacity-70">
                          {item.subtitle}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            ))}
          </nav>
        ) : null}

        {/* Active Editor Form */}
        {viewMode !== "preview" ? (
          <div className="cms-editor">
            <div className="mx-auto max-w-2xl space-y-4 pb-16">{renderActivePanel()}</div>
          </div>
        ) : null}

        {/* Live Preview Frame */}
        {viewMode !== "editor" ? (
          <div className="cms-preview">
            <div className="cms-preview__bar">
              <div className="flex items-center gap-1.5">
                {(
                  [
                    ["desktop", "Desktop"],
                    ["tablet", "Tablet"],
                    ["mobile", "Móvil"],
                  ] as const
                ).map(([vp, label]) => (
                  <button
                    key={vp}
                    type="button"
                    onClick={() => setViewport(vp)}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                      viewport === vp
                        ? "bg-navy text-white"
                        : "text-muted hover:bg-mist hover:text-navy"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setSelectMode((v) => !v)}
                className={`rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                  selectMode
                    ? "bg-[var(--teal)] text-white"
                    : "border border-line bg-white text-muted hover:text-navy"
                }`}
              >
                {selectMode ? "✎ Clic para editar: ON" : "Clic para editar: OFF"}
              </button>
            </div>
            <div ref={stageRef} className="cms-preview__stage">
              <div
                className="cms-preview__frame"
                style={{
                  width: Math.round(targetWidth * previewScale),
                  height: Math.round(scaledHeight * previewScale),
                }}
              >
                <iframe
                  ref={iframeRef}
                  src="/crm/cms/preview"
                  title="Vista previa en vivo de la landing"
                  className="border-0 bg-white"
                  style={{
                    width: targetWidth,
                    height: scaledHeight,
                    transform: `scale(${previewScale})`,
                    transformOrigin: "top left",
                  }}
                />
              </div>
            </div>
          </div>
        ) : null}
      </div>

      {/* Media Library Modal */}
      {mediaCallback ? (
        <CmsMediaLibrary
          onSelect={(url) => mediaCallback(url)}
          onClose={() => setMediaCallback(null)}
          onNotify={notify}
        />
      ) : null}

      {/* Publish Diff Modal */}
      {publishOpen ? (
        <div
          className="fixed inset-0 z-[130] flex items-center justify-center bg-navy-deep/55 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPublishOpen(false);
          }}
        >
          <div className="w-full max-w-md space-y-4 rounded-2xl border border-line bg-white p-5 shadow-2xl">
            <div>
              <h3 className="font-display text-lg font-semibold text-navy">
                Publicar cambios en la landing
              </h3>
              <p className="mt-1 text-xs text-muted">
                Se actualizará la web pública al instante y se guardará una nueva versión en el historial.
              </p>
            </div>

            <div className="rounded-xl border border-line/80 bg-[#fafafe] p-3">
              <p className="text-[10px] font-bold uppercase tracking-wider text-muted">
                Secciones modificadas ({changedVsPublished.length})
              </p>
              {changedVsPublished.length ? (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {changedVsPublished.map((key) => (
                    <span
                      key={key}
                      className="rounded-full bg-aqua px-2.5 py-0.5 text-[11px] font-semibold text-navy"
                    >
                      {CMS_SECTION_LABELS[key]}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="mt-1 text-xs text-muted">
                  No hay diferencias detectadas con la versión publicada actual.
                </p>
              )}
            </div>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-navy">
                Nota de versión (opcional)
              </span>
              <input
                type="text"
                value={publishLabel}
                onChange={(e) => setPublishLabel(e.target.value)}
                placeholder="Ej: Nuevo titular hero y promo de verano"
                className="cms-input"
              />
            </label>

            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setPublishOpen(false)} className="cms-mini-btn">
                Cancelar
              </button>
              <button
                type="button"
                disabled={publishing || !workspace.tableReady}
                onClick={() => void publishNow()}
                className="crm-btn crm-btn-primary !min-h-9 !px-4 !text-xs"
              >
                {publishing ? "Publicando…" : "Confirmar y publicar"}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* History Drawer */}
      {historyOpen ? (
        <div
          className="fixed inset-0 z-[130] flex justify-end bg-navy-deep/45 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) setHistoryOpen(false);
          }}
        >
          <div className="flex h-full w-full max-w-sm flex-col border-l border-line bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <div>
                <h3 className="font-display text-base font-semibold text-navy">
                  Historial de versiones
                </h3>
                <p className="text-xs text-muted">Restaurá cualquier versión al borrador.</p>
              </div>
              <button type="button" onClick={() => setHistoryOpen(false)} className="cms-mini-btn">
                ×
              </button>
            </div>
            <div className="flex-1 space-y-2.5 overflow-y-auto p-4">
              {workspace.revisions.length === 0 ? (
                <p className="py-10 text-center text-xs text-muted">
                  Aún no hay publicaciones registradas.
                </p>
              ) : (
                workspace.revisions.map((rev) => (
                  <div
                    key={rev.id}
                    className="space-y-2 rounded-2xl border border-line/80 bg-[#fafafe] p-3.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold text-navy">v{rev.version}</span>
                      <span className="text-[10px] text-muted">{formatDateTime(rev.created_at)}</span>
                    </div>
                    <p className="text-xs font-semibold text-ink">{rev.label}</p>
                    {rev.changed_sections.length ? (
                      <div className="flex flex-wrap gap-1">
                        {rev.changed_sections.map((s) => (
                          <span
                            key={s}
                            className="rounded-full bg-mist px-2 py-0.5 text-[10px] font-medium text-navy"
                          >
                            {CMS_SECTION_LABELS[s as CmsTopKey] || s}
                          </span>
                        ))}
                      </div>
                    ) : null}
                    <button
                      type="button"
                      className="cms-mini-btn cms-mini-btn--primary w-full justify-center"
                      onClick={() => {
                        if (!window.confirm(`¿Restaurar la versión v${rev.version} en el borrador actual?`)) return;
                        void runAction(
                          { action: "restore", revisionId: rev.id },
                          `Versión v${rev.version} restaurada al borrador.`
                        );
                      }}
                    >
                      Restaurar al borrador
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      ) : null}

      {/* Quick Jump Palette (Ctrl+K) */}
      {quickOpen ? (
        <div
          className="fixed inset-0 z-[140] flex items-start justify-center bg-navy-deep/45 px-4 pt-24 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) setQuickOpen(false);
          }}
        >
          <div className="w-full max-w-md overflow-hidden rounded-2xl border border-line bg-white shadow-2xl">
            <input
              autoFocus
              type="search"
              value={quickQuery}
              onChange={(e) => setQuickQuery(e.target.value)}
              placeholder="Ir a sección del CMS…"
              className="w-full border-b border-line px-4 py-3 text-sm text-navy outline-none"
            />
            <div className="max-h-72 overflow-y-auto p-1.5">
              {quickMatches.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActivePanel(item.id);
                    setQuickOpen(false);
                    setQuickQuery("");
                    if (viewMode === "preview") setViewMode("split");
                  }}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left transition hover:bg-mist"
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-mist text-xs font-bold text-navy">
                    {item.icon}
                  </span>
                  <span>
                    <span className="block text-xs font-semibold text-navy">{item.title}</span>
                    <span className="block text-[10px] text-muted">{item.subtitle}</span>
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : null}

      {/* SQL Setup Modal */}
      {sqlOpen ? (
        <div
          className="fixed inset-0 z-[140] flex items-center justify-center bg-navy-deep/55 p-4 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSqlOpen(false);
          }}
        >
          <div className="flex max-h-[85vh] w-full max-w-2xl flex-col gap-3 rounded-2xl border border-line bg-white p-5 shadow-2xl">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-lg font-semibold text-navy">
                  Script SQL de instalación (Supabase)
                </h3>
                <p className="text-xs text-muted">
                  Pegalo en Supabase → SQL Editor → Run. También está en <code>supabase/landing_cms.sql</code>.
                </p>
              </div>
              <button type="button" onClick={() => setSqlOpen(false)} className="cms-mini-btn">
                Cerrar ×
              </button>
            </div>
            <pre className="flex-1 overflow-auto rounded-xl bg-[#16112d] p-4 font-mono text-[11px] leading-relaxed text-[#e7f6fb]">
              {CMS_SETUP_SQL}
            </pre>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                className="crm-btn crm-btn-primary !min-h-9 !px-4 !text-xs"
                onClick={async () => {
                  await navigator.clipboard.writeText(CMS_SETUP_SQL);
                  notify("SQL copiado al portapapeles.", "ok");
                }}
              >
                Copiar SQL
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* Toast */}
      {toast ? (
        <div
          role="status"
          className={`fixed bottom-5 right-5 z-[150] rounded-2xl px-4 py-2.5 text-xs font-semibold text-white shadow-xl ${
            toast.tone === "error" ? "bg-rose-600" : "bg-navy"
          }`}
        >
          {toast.text}
        </div>
      ) : null}
    </div>
  );
}
