"use client";

import { useEffect, useState } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { AnnouncementBar } from "@/components/cms/AnnouncementBar";
import { LandingView } from "@/components/cms/LandingView";
import {
  CMS_PREVIEW_MESSAGE,
  CMS_PREVIEW_READY,
  CMS_SELECT_MESSAGE,
  buildThemeCss,
  type LandingCmsContent,
} from "@/lib/cms/schema";

const SECTION_LABELS: Record<string, string> = {
  header: "Header y Menú",
  hero: "Hero y Cotizador",
  companias: "Compañías",
  productor: "Productor",
  pillars: "Qué hacemos",
  seguros: "Coberturas",
  ctaBand: "Banda CTA",
  faqs: "Preguntas Frecuentes",
  footer: "Footer y Legal",
};

export function CmsPreviewClient({ initial }: { initial: LandingCmsContent }) {
  const [cms, setCms] = useState<LandingCmsContent>(initial);
  const [selectMode, setSelectMode] = useState(true);
  const [hovered, setHovered] = useState<{ label: string; rect: DOMRect } | null>(null);

  useEffect(() => {
    function onMessage(event: MessageEvent) {
      if (event.origin !== window.location.origin) return;
      const data = event.data as {
        type?: string;
        content?: LandingCmsContent;
        selectMode?: boolean;
      };
      if (data?.type === CMS_PREVIEW_MESSAGE) {
        if (data.content) setCms(data.content);
        if (typeof data.selectMode === "boolean") {
          setSelectMode(data.selectMode);
          if (!data.selectMode) setHovered(null);
        }
      }
    }

    window.addEventListener("message", onMessage);
    if (window.parent && window.parent !== window) {
      window.parent.postMessage({ type: CMS_PREVIEW_READY }, window.location.origin);
    }
    return () => window.removeEventListener("message", onMessage);
  }, []);

  useEffect(() => {
    if (!selectMode) return;

    function resolveSection(target: EventTarget | null) {
      if (!(target instanceof HTMLElement)) return null;
      return target.closest<HTMLElement>("[data-cms-section]");
    }

    function labelForKey(key: string) {
      if (key.startsWith("custom:")) {
        const id = key.slice("custom:".length);
        const found = cms.customSections.find((c) => c.id === id);
        return found ? `Bloque: ${found.label}` : "Bloque dinámico";
      }
      return SECTION_LABELS[key] || key;
    }

    function onMove(event: MouseEvent) {
      const el = resolveSection(event.target);
      if (!el) {
        setHovered(null);
        return;
      }
      const key = el.getAttribute("data-cms-section") || "";
      setHovered({ label: labelForKey(key), rect: el.getBoundingClientRect() });
    }

    function onClick(event: MouseEvent) {
      const el = resolveSection(event.target);
      if (!el) return;
      const key = el.getAttribute("data-cms-section") || "";
      if (!key) return;
      event.preventDefault();
      event.stopPropagation();
      if (window.parent && window.parent !== window) {
        window.parent.postMessage(
          { type: CMS_SELECT_MESSAGE, sectionKey: key },
          window.location.origin
        );
      }
    }

    function onLeave() {
      setHovered(null);
    }

    document.addEventListener("mousemove", onMove);
    document.addEventListener("click", onClick, true);
    document.addEventListener("mouseleave", onLeave);
    return () => {
      document.removeEventListener("mousemove", onMove);
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("mouseleave", onLeave);
    };
  }, [selectMode, cms.customSections]);

  return (
    <div className="relative flex min-h-screen flex-col bg-cloud font-sans text-ink">
      <style dangerouslySetInnerHTML={{ __html: buildThemeCss(cms.theme) }} />

      <div data-cms-section="header">
        <AnnouncementBar bar={cms.site.announcementBar} />
        <Header
          cmsHeader={cms.header}
          cmsCompanias={cms.companias.items.filter((c) => c.enabled && c.logo)}
          cmsSeguros={cms.seguros.items.filter((s) => s.enabled)}
          logoSrc={cms.site.logoDarkUrl}
          brandName={cms.site.lockup}
        />
      </div>

      <main className="flex-1">
        <LandingView cms={cms} preview />
      </main>

      <div data-cms-section="footer">
        <Footer
          cmsFooter={cms.footer}
          cmsSite={cms.site}
          logoSrc={cms.site.logoDarkUrl}
        />
      </div>

      <WhatsAppButton
        phone={cms.site.whatsapp}
        message={cms.site.whatsappMessage}
        label={cms.site.whatsappFabLabel}
      />

      {selectMode && hovered ? (
        <div
          aria-hidden
          style={{
            position: "fixed",
            top: hovered.rect.top,
            left: hovered.rect.left,
            width: hovered.rect.width,
            height: hovered.rect.height,
            pointerEvents: "none",
            zIndex: 9999,
            border: "2px solid #5fc4e5",
            boxShadow: "inset 0 0 0 1px rgba(53,40,114,0.45), 0 0 0 2px rgba(95,196,229,0.22)",
            borderRadius: "4px",
          }}
        >
          <span
            style={{
              position: "absolute",
              top: 8,
              left: 8,
              background: "#352872",
              color: "white",
              fontSize: 11,
              fontWeight: 700,
              padding: "3px 10px",
              borderRadius: 999,
              boxShadow: "0 4px 12px rgba(26,16,56,0.3)",
              letterSpacing: "0.02em",
            }}
          >
            ✎ Editar: {hovered.label}
          </span>
        </div>
      ) : null}
    </div>
  );
}
