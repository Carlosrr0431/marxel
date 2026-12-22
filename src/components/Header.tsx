"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { Logo } from "./Logo";
import { CompanyMark, type CompanyMarkItem } from "./CompanyMark";
import { companias, seguros } from "@/lib/content";
import { sanitizeHref, type CmsHeaderSection } from "@/lib/cms/schema";

const DEFAULT_HEADER_LINKS = [
  { id: "salud", label: "Salud", href: "/salud", enabled: true },
  { id: "viajero", label: "Viajero", href: "/viajero", enabled: true },
  { id: "quienes", label: "Quiénes somos", href: "/quienes-somos", enabled: true },
  { id: "contacto", label: "Contacto", href: "/contacto", enabled: true },
];

export function Header({
  cmsHeader,
  cmsCompanias,
  cmsSeguros,
  logoSrc,
  brandName,
}: {
  cmsHeader?: CmsHeaderSection;
  cmsCompanias?: CompanyMarkItem[];
  cmsSeguros?: { slug: string; title: string; href: string }[];
  logoSrc?: string;
  brandName?: string;
} = {}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [panel, setPanel] = useState<"seguros" | "companias" | null>(null);

  const segurosList = cmsSeguros?.length ? cmsSeguros : seguros;
  const companiasList = cmsCompanias?.length ? cmsCompanias : companias;
  const navItems = (cmsHeader?.links?.length ? cmsHeader.links : DEFAULT_HEADER_LINKS).filter(
    (l) => l.enabled !== false && l.label.trim()
  );
  const segurosLabel = cmsHeader?.segurosLabel || "Seguros";
  const segurosAllLabel = cmsHeader?.segurosAllLabel || "Ver todos los seguros";
  const companiasLabel = cmsHeader?.companiasLabel || "Compañías";
  const ctaLabel = cmsHeader?.ctaLabel || "Cotizar auto";
  const ctaHref = sanitizeHref(cmsHeader?.ctaHref, "/#cotizar-auto");

  useEffect(() => {
    setOpen(false);
    setPanel(null);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <header className="site-header">
        <div className="container-mx site-header__bar">
          <Logo srcOverride={logoSrc} altOverride={brandName} />

          <nav className="site-header__nav hidden items-center gap-1 lg:flex" aria-label="Principal">
            <NavMenu label={segurosLabel}>
              <ul className="nav-menu__list">
                {segurosList.map((item) => (
                  <li key={item.slug}>
                    <Link href={sanitizeHref(item.href, "/seguros")}>{item.title}</Link>
                  </li>
                ))}
                <li>
                  <Link href="/seguros">{segurosAllLabel}</Link>
                </li>
              </ul>
            </NavMenu>
            <NavMenu label={companiasLabel} wide>
              <div className="nav-menu__companies">
                {companiasList.map((company) => (
                  <Link
                    key={company.slug}
                    href={`/companias#${company.slug}`}
                    aria-label={company.name}
                  >
                    <CompanyMark company={company} />
                  </Link>
                ))}
              </div>
            </NavMenu>
            {navItems.map((link) => (
              <TopLink key={link.id} href={sanitizeHref(link.href, "/")} pathname={pathname}>
                {link.label}
              </TopLink>
            ))}
          </nav>

          <div className="site-header__cta">
            <Link href={ctaHref} className="btn btn-primary hidden !min-h-10 !px-5 lg:inline-flex">
              {ctaLabel}
            </Link>
          </div>

          <button
            type="button"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-line bg-white text-navy lg:hidden"
            aria-expanded={open}
            aria-controls="menu-movil"
            aria-label={open ? "Cerrar menú" : "Abrir menú"}
            onClick={() => setOpen((v) => !v)}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
              {open ? (
                <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              ) : (
                <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              )}
            </svg>
          </button>
        </div>
      </header>

      {open ? (
        <div id="menu-movil" className="site-mobile-nav lg:hidden">
          <nav
            className="container-mx flex flex-col gap-1 py-5"
            aria-label="Móvil"
            onClick={(event) => {
              if ((event.target as HTMLElement).closest("a")) setOpen(false);
            }}
          >
            <button type="button" className="mobile-acc" onClick={() => setPanel(panel === "seguros" ? null : "seguros")}>
              {segurosLabel}
            </button>
            {panel === "seguros" ? (
              <div className="mobile-acc__body">
                {segurosList.map((item) => (
                  <Link key={item.slug} href={sanitizeHref(item.href, "/seguros")}>
                    {item.title}
                  </Link>
                ))}
              </div>
            ) : null}
            <button type="button" className="mobile-acc" onClick={() => setPanel(panel === "companias" ? null : "companias")}>
              {companiasLabel}
            </button>
            {panel === "companias" ? (
              <div className="mobile-acc__body">
                {companiasList.map((company) => (
                  <Link key={company.slug} href={`/companias#${company.slug}`}>
                    {company.name}
                  </Link>
                ))}
              </div>
            ) : null}
            {navItems.map((link) => (
              <Link
                key={link.id}
                href={sanitizeHref(link.href, "/")}
                className="rounded-xl px-4 py-3.5 text-base font-medium text-navy"
              >
                {link.label}
              </Link>
            ))}
            <Link href={ctaHref} className="btn btn-primary mt-3 w-full py-3.5">
              {ctaLabel}
            </Link>
          </nav>
        </div>
      ) : null}
    </>
  );
}

function TopLink({
  href,
  pathname,
  children,
}: {
  href: string;
  pathname: string;
  children: string;
}) {
  const active = pathname === href || pathname.startsWith(`${href}/`);
  return (
    <Link
      href={href}
      className={`rounded-lg px-3.5 py-2 text-sm font-medium transition ${
        active ? "bg-mist text-navy" : "text-muted hover:bg-mist/70 hover:text-navy"
      }`}
    >
      {children}
    </Link>
  );
}

function NavMenu({
  label,
  wide,
  children,
}: {
  label: string;
  wide?: boolean;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  useEffect(() => {
    setOpen(false);
  }, [pathname]);
  return (
    <div className="nav-menu" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      <button type="button" className="nav-menu__btn" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        {label}
        <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden>
          <path d="M2 4.5 6 8l4-3.5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      </button>
      {open ? <div className={`nav-menu__panel${wide ? " is-wide" : ""}`}>{children}</div> : null}
    </div>
  );
}
