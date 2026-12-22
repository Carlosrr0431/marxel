"use client";

import Link from "next/link";
import { useState } from "react";
import type { CmsAnnouncementBar } from "@/lib/cms/schema";
import { sanitizeHref } from "@/lib/cms/schema";

const TONE_CLASSES: Record<CmsAnnouncementBar["tone"], string> = {
  navy: "bg-[var(--navy-deep)] text-white",
  teal: "bg-[var(--teal)] text-white",
  gold: "bg-[var(--gold)] text-[#1a1038]",
};

export function AnnouncementBar({ bar }: { bar: CmsAnnouncementBar }) {
  const [dismissed, setDismissed] = useState(false);

  if (!bar.enabled || dismissed || !bar.text.trim()) return null;

  const href = sanitizeHref(bar.ctaHref, "/");

  return (
    <div
      className={`relative z-[55] w-full px-4 py-2 text-center text-xs font-medium sm:text-sm ${TONE_CLASSES[bar.tone]}`}
      role="region"
      aria-label="Aviso destacado"
    >
      <div className="container-mx flex flex-wrap items-center justify-center gap-x-3 gap-y-1 pr-7">
        <span>{bar.text}</span>
        {bar.ctaLabel.trim() ? (
          <Link
            href={href}
            className="inline-flex items-center gap-1 rounded-full bg-white/18 px-3 py-0.5 text-xs font-semibold underline-offset-2 transition hover:bg-white/28"
          >
            {bar.ctaLabel}
            <span aria-hidden>→</span>
          </Link>
        ) : null}
      </div>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        aria-label="Cerrar aviso"
        className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 opacity-75 transition hover:bg-white/15 hover:opacity-100"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden>
          <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
        </svg>
      </button>
    </div>
  );
}
