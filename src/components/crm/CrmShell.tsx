"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { CrmSidebar } from "@/components/crm/CrmSidebar";
import { CrmSearch } from "@/components/crm/CrmSearch";

const COLLAPSE_KEY = "marxel_crm_sidebar_collapsed";

type SearchItem = {
  id: string;
  label: string;
  sub?: string;
  href: string;
  kind: "lead" | "afiliado";
};

export function CrmShell({
  badges,
  searchItems,
  children,
}: {
  badges: { inbox: number; seguimientos: number; chatbot: number; chats?: number; formulario?: number };
  searchItems: SearchItem[];
  children: React.ReactNode;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const onCollapsedChange = useCallback((next: boolean) => {
    setCollapsed(next);
    try {
      localStorage.setItem(COLLAPSE_KEY, next ? "1" : "0");
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(COLLAPSE_KEY);
      if (saved === "1" || saved === "0") {
        setCollapsed(saved === "1");
        return;
      }
      setCollapsed(window.matchMedia("(max-width: 1023px)").matches);
    } catch {
      /* ignore */
    }
  }, []);
  const pathname = usePathname();
  const search = useSearchParams();
  const isChatsPage = pathname === "/crm/chats";
  const isCalendarPage = pathname === "/crm/calendario";
  const isQuotePage = pathname === "/crm/cotizar";
  const isCmsPage = pathname.startsWith("/crm/cms");
  const isMailingPage = pathname.startsWith("/crm/mailing");
  const isChatbotPage = pathname === "/crm/leads" && search.get("origen") === "chatbot";
  const exportHref = pathname.startsWith("/crm/afiliados")
    ? "/api/crm/export?type=afiliados"
    : "/api/crm/export?type=leads";

  return (
    <div className={`crm-shell${collapsed ? " is-sidebar-collapsed" : ""}${isChatsPage ? " is-fullchat" : ""}${isCalendarPage ? " is-calendar" : ""}${isQuotePage ? " is-quote" : ""}${isCmsPage ? " is-cms" : ""}`}>
      <a href="#crm-content" className="crm-skip">
        Saltar al contenido
      </a>
      <CrmSidebar
        badges={badges}
        collapsed={collapsed}
        onCollapsedChange={onCollapsedChange}
      />
      {!collapsed ? (
        <button
          type="button"
          className="crm-sidebar-backdrop"
          aria-label="Cerrar menú"
          onClick={() => onCollapsedChange(true)}
        />
      ) : null}
      <div className="crm-main">
        {!isChatsPage && !isMailingPage && !isChatbotPage && !isCalendarPage && !isQuotePage && !isCmsPage && (
          <header className="crm-topbar">
            <button
              type="button"
              className="crm-icon-btn crm-icon-btn--light lg:hidden"
              aria-label={collapsed ? "Expandir menú" : "Replegar menú"}
              aria-expanded={!collapsed}
              aria-controls="crm-sidebar"
              onClick={() => onCollapsedChange(!collapsed)}
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
              </svg>
            </button>
            <CrmSearch items={searchItems} />
            <div className="ml-auto flex shrink-0 items-center gap-2">
              <Link href={exportHref} className="crm-btn crm-btn-ghost hidden sm:inline-flex">
                Exportar
              </Link>
              <Link href="/crm/leads/nuevo" className="crm-btn crm-btn-primary" aria-label="Nuevo lead">
                <span className="sm:hidden" aria-hidden="true">
                  +
                </span>
                <span className="hidden sm:inline">+ Lead</span>
              </Link>
            </div>
          </header>
        )}
        {isChatbotPage && (
          <header className="crm-topbar crm-topbar--mail lg:hidden">
            <button
              type="button"
              className="crm-icon-btn crm-icon-btn--light"
              aria-label={collapsed ? "Expandir menú" : "Replegar menú"}
              aria-expanded={!collapsed}
              aria-controls="crm-sidebar"
              onClick={() => onCollapsedChange(!collapsed)}
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
              </svg>
            </button>
          </header>
        )}
        {isMailingPage && (
          <header className="crm-topbar crm-topbar--mail lg:hidden">
            <button
              type="button"
              className="crm-icon-btn crm-icon-btn--light"
              aria-label={collapsed ? "Expandir menú" : "Replegar menú"}
              aria-expanded={!collapsed}
              aria-controls="crm-sidebar"
              onClick={() => onCollapsedChange(!collapsed)}
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
              </svg>
            </button>
          </header>
        )}
        {isCmsPage ? (
          <div className="crm-cal-mobiletoggle">
            <button
              type="button"
              className="crm-icon-btn crm-icon-btn--light"
              aria-label={collapsed ? "Expandir menú" : "Replegar menú"}
              aria-expanded={!collapsed}
              aria-controls="crm-sidebar"
              onClick={() => onCollapsedChange(!collapsed)}
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
              </svg>
            </button>
          </div>
        ) : null}
        {isQuotePage ? (
          <div className="crm-cal-mobiletoggle">
            <button
              type="button"
              className="crm-icon-btn crm-icon-btn--light"
              aria-label={collapsed ? "Expandir menú" : "Replegar menú"}
              aria-expanded={!collapsed}
              aria-controls="crm-sidebar"
              onClick={() => onCollapsedChange(!collapsed)}
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
              </svg>
            </button>
          </div>
        ) : null}
        {isCalendarPage ? (
          <div className="crm-cal-mobiletoggle">
            <button
              type="button"
              className="crm-icon-btn crm-icon-btn--light"
              aria-label={collapsed ? "Expandir menú" : "Replegar menú"}
              aria-expanded={!collapsed}
              aria-controls="crm-sidebar"
              onClick={() => onCollapsedChange(!collapsed)}
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
              </svg>
            </button>
          </div>
        ) : null}
        {isChatsPage && (
          <div className="crm-chats-mobiletoggle">
            <button
              type="button"
              className="crm-icon-btn crm-icon-btn--light"
              aria-label={collapsed ? "Expandir menú" : "Replegar menú"}
              onClick={() => onCollapsedChange(!collapsed)}
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
              </svg>
            </button>
          </div>
        )}
        <main id="crm-content" className="crm-content">
          {children}
        </main>
      </div>
    </div>
  );
}
