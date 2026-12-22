"use client";

import { Fragment } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { logoutCrm } from "@/lib/crm/actions";
import { Logo } from "@/components/Logo";

const links = [
  { href: "/crm", label: "Dashboard", exact: true, icon: "grid" as const, group: "Resumen" },
  { href: "/crm/inbox", label: "Inbox", icon: "inbox" as const },
  { href: "/crm/whatsapp", label: "WhatsApp", icon: "phone" as const, group: "Conversaciones" },
  { href: "/crm/chats", label: "Chats", icon: "bubbles" as const },
  { href: "/crm/pipeline", label: "Pipeline", icon: "kanban" as const, group: "Ventas" },
  { href: "/crm/leads", label: "Leads", icon: "users" as const },
  { href: "/crm/formulario", label: "Formulario", icon: "form" as const },
  { href: "/crm/visitas", label: "Visitas", icon: "spark" as const },
  { href: "/crm/cotizar", label: "Cotizar", icon: "car" as const },
  { href: "/crm/cotizaciones", label: "Cotizaciones", icon: "stack" as const },
  { href: "/crm/calendario", label: "Calendario", icon: "calendar" as const, group: "Agenda" },
  { href: "/crm/mailing", label: "Mailing", icon: "mail" as const, group: "Herramientas" },
  { href: "/crm/cms", label: "CMS Landing", icon: "layout" as const, group: "Sitio web" },
];

function NavIcon({ name }: { name: (typeof links)[number]["icon"] }) {
  const props = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    className: "h-[18px] w-[18px] shrink-0",
    "aria-hidden": true,
  };

  if (name === "grid") {
    return (
      <svg {...props}>
        <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" />
        <rect x="13.5" y="3.5" width="7" height="7" rx="1.5" />
        <rect x="3.5" y="13.5" width="7" height="7" rx="1.5" />
        <rect x="13.5" y="13.5" width="7" height="7" rx="1.5" />
      </svg>
    );
  }
  if (name === "inbox") {
    return (
      <svg {...props}>
        <path d="M4 13h4l1.5 2h5L16 13h4v5.5A1.5 1.5 0 0 1 18.5 20h-13A1.5 1.5 0 0 1 4 18.5V13z" />
        <path d="M4 13l2.2-7.2A2 2 0 0 1 8.1 4.5h7.8a2 2 0 0 1 1.9 1.3L20 13" />
      </svg>
    );
  }
  if (name === "kanban") {
    return (
      <svg {...props}>
        <rect x="3.5" y="4" width="5" height="16" rx="1.4" />
        <rect x="9.5" y="4" width="5" height="11" rx="1.4" />
        <rect x="15.5" y="4" width="5" height="8" rx="1.4" />
      </svg>
    );
  }
  if (name === "users") {
    return (
      <svg {...props}>
        <circle cx="9" cy="8" r="3" />
        <path d="M3.5 18.5c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5" />
        <circle cx="16.5" cy="8.5" r="2.3" />
        <path d="M16 13.6c1.9.4 3.4 1.8 4 4.4" />
      </svg>
    );
  }
  if (name === "calendar") {
    return (
      <svg {...props}>
        <rect x="3.5" y="5" width="17" height="15" rx="2" />
        <path d="M8 3.5V7M16 3.5V7M3.5 10h17" />
      </svg>
    );
  }
  if (name === "phone") {
    return (
      <svg {...props}>
        <path d="M7.2 3.8h3.2l1.2 3-1.8 1.1a12.5 12.5 0 0 0 5.1 5.1l1.1-1.8 3 1.2v3.2a1.6 1.6 0 0 1-1.7 1.6C9.8 16.8 7.2 8.4 7.3 5.4a1.6 1.6 0 0 1 1.6-1.6z" />
      </svg>
    );
  }
  if (name === "bubbles") {
    return (
      <svg {...props}>
        <path d="M5 6.5A2.5 2.5 0 0 1 7.5 4h7A2.5 2.5 0 0 1 17 6.5v4a2.5 2.5 0 0 1-2.5 2.5H11l-3 2.2V13H7.5A2.5 2.5 0 0 1 5 10.5v-4z" />
        <path d="M8 16.2c.4 1.4 1.8 2.3 3.4 2.3h2.1L16.8 21v-2.2h.7A2.5 2.5 0 0 0 20 16.3v-3.2" />
      </svg>
    );
  }
  if (name === "car") {
    return (
      <svg {...props}>
        <path d="M4 14.5h16" />
        <path d="M6.5 14.5l1.2-4.2A2 2 0 0 1 9.6 8.8h4.8a2 2 0 0 1 1.9 1.5l1.2 4.2" />
        <circle cx="7.5" cy="16.2" r="1.3" />
        <circle cx="16.5" cy="16.2" r="1.3" />
      </svg>
    );
  }
  if (name === "form") {
    return (
      <svg {...props}>
        <path d="M7 3.5h7l4 4V20a1.5 1.5 0 0 1-1.5 1.5H7A1.5 1.5 0 0 1 5.5 20V5A1.5 1.5 0 0 1 7 3.5z" />
        <path d="M14 3.5V8h4.5M8.5 12h7M8.5 15.5h5" />
      </svg>
    );
  }
  if (name === "spark") {
    return (
      <svg {...props}>
        <path d="M12 3.5v3M12 17.5v3M4.8 6.2l2.1 2.1M17.1 15.7l2.1 2.1M3.5 12h3M17.5 12h3M4.8 17.8l2.1-2.1M17.1 8.3l2.1-2.1" />
        <circle cx="12" cy="12" r="3.2" />
      </svg>
    );
  }
  if (name === "stack") {
    return (
      <svg {...props}>
        <path d="M7 4.5h8.5A1.5 1.5 0 0 1 17 6v11" />
        <path d="M5.5 7.5h8.5A1.5 1.5 0 0 1 15.5 9v9.5a1.5 1.5 0 0 1-1.5 1.5H5.5A1.5 1.5 0 0 1 4 18.5v-9.5A1.5 1.5 0 0 1 5.5 7.5z" />
        <path d="M7.2 11.5h5.2M7.2 14.5h3.6" />
      </svg>
    );
  }
  if (name === "mail") {
    return (
      <svg {...props}>
        <rect x="3.5" y="6" width="17" height="12" rx="2" />
        <path d="M4 7.5 12 13l8-5.5" />
      </svg>
    );
  }
  if (name === "layout") {
    return (
      <svg {...props}>
        <rect x="3.5" y="4" width="17" height="16" rx="2" />
        <path d="M3.5 9.5h17M9.5 9.5V20" />
      </svg>
    );
  }
  return (
    <svg {...props}>
      <path d="M5 6.5h10M5 12h14M5 17.5h8" />
      <path d="M17 5.5c1.8 1.4 1.8 3.6 0 5" />
    </svg>
  );
}

export function CrmSidebar({
  badges,
  collapsed,
  onCollapsedChange,
}: {
  badges?: { inbox?: number; chats?: number; formulario?: number };
  collapsed: boolean;
  onCollapsedChange: (collapsed: boolean) => void;
}) {
  const pathname = usePathname();

  function closeOnMobile() {
    if (window.matchMedia("(max-width: 1023px)").matches) onCollapsedChange(true);
  }

  return (
    <aside
      id="crm-sidebar"
      className="crm-sidebar"
      aria-label="Navegación del CRM"
    >
        <div className="crm-sidebar__brand">
          <Link
            href="/crm"
            className="crm-sidebar__brand-copy block rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-soft/70"
            onClick={closeOnMobile}
          >
            <Logo href={null} light size="xs" />
          </Link>
          <button
            type="button"
            className="crm-icon-btn"
            aria-label={collapsed ? "Expandir menú" : "Replegar menú"}
            aria-expanded={!collapsed}
            aria-controls="crm-sidebar"
            onClick={() => onCollapsedChange(!collapsed)}
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              {collapsed ? (
                <path d="M9 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
              ) : (
                <path d="M15 6l-6 6 6 6" strokeLinecap="round" strokeLinejoin="round" />
              )}
            </svg>
          </button>
        </div>

        <nav className="crm-sidebar__nav">
          {links.map((link) => {
            const active =
              link.href === "/crm/leads"
                ? pathname === "/crm/leads" || pathname.startsWith("/crm/leads/")
                : link.exact
                  ? pathname === link.href
                  : pathname === link.href || pathname.startsWith(`${link.href}/`);
            const badge =
              link.href === "/crm/inbox"
                ? badges?.inbox
                :               link.href === "/crm/chats"
                  ? badges?.chats
                  : link.href === "/crm/formulario"
                    ? badges?.formulario
                    : undefined;

            return (
              <Fragment key={link.href}>
                {"group" in link && link.group && link.href !== "/crm" ? <span className="crm-nav-sep" aria-hidden="true" /> : null}
                <Link
                  href={link.href}
                  title={link.label}
                  className={`crm-nav-link ${active ? "is-active" : ""}`}
                  onClick={closeOnMobile}
                >
                  <NavIcon name={link.icon} />
                  <span className="crm-nav-link__label min-w-0 flex-1 truncate">{link.label}</span>
                  {badge && badge > 0 ? (
                    <span className="crm-nav-badge">{badge > 99 ? "99+" : badge}</span>
                  ) : null}
                </Link>
              </Fragment>
            );
          })}
        </nav>

        <div className="crm-sidebar__foot">
          <form action={logoutCrm}>
            <button
              type="submit"
              title="Cerrar sesión"
              className="crm-nav-link crm-nav-link--quiet w-full text-left"
            >
              <svg
                viewBox="0 0 24 24"
                className="h-[18px] w-[18px] shrink-0"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                aria-hidden="true"
              >
                <path d="M10 7V5.5A1.5 1.5 0 0 1 11.5 4h7A1.5 1.5 0 0 1 20 5.5v13a1.5 1.5 0 0 1-1.5 1.5h-7A1.5 1.5 0 0 1 10 18.5V17" strokeLinecap="round" />
                <path d="M4 12h10M7 9l-3 3 3 3" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span className="crm-nav-link__label min-w-0 flex-1 truncate">Cerrar sesión</span>
            </button>
          </form>
        </div>
    </aside>
  );
}
