import Link from "next/link";
import { HomeAutoQuote } from "@/components/HomeAutoQuote";
import { CompanyMarquee } from "@/components/CompanyMarquee";
import { Icon } from "@/components/Icon";
import { SectionHeading } from "@/components/SectionHeading";
import { Reveal } from "@/components/Reveal";
import { FaqAccordion } from "@/components/FaqAccordion";
import { CustomSectionBlock } from "@/components/cms/CustomSectionBlock";
import {
  sanitizeHref,
  sanitizeImageUrl,
  type CmsIconName,
  type LandingCmsContent,
} from "@/lib/cms/schema";

export function LandingView({
  cms,
  preview = false,
}: {
  cms: LandingCmsContent;
  preview?: boolean;
}) {
  const customMap = new Map(cms.customSections.map((s) => [s.id, s]));
  const marqueeCompanies = cms.companias.items
    .filter((c) => c.enabled && c.showInMarquee && c.logo)
    .map((c) => ({ slug: c.slug, name: c.name, logo: c.logo }));
  const enabledPillars = cms.pillars.items.filter((p) => p.enabled);
  const enabledSeguros = cms.seguros.items.filter((s) => s.enabled);
  const heroBg = sanitizeImageUrl(cms.hero.backgroundImageUrl, "");

  const renderSection = (key: string) => {
    if (key === "hero") {
      return (
        <section
          key="hero"
          className={`hero-section hero-section--wizard${heroBg ? " hero-section--cover" : ""}`}
          {...(preview ? { "data-cms-section": "hero" } : {})}
        >
          {heroBg ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={heroBg} alt="" className="hero-cover" aria-hidden />
              <div className="hero-cover-scrim" aria-hidden />
            </>
          ) : null}
          <div className="container-mx hero-section__inner hero-section__inner--quote hero-section__inner--wizard">
            <div id="cotizar-auto" className="hero-visual hero-visual--quote hero-visual--wizard">
              <HomeAutoQuote
                heroCopy={{
                  kicker: cms.hero.kicker,
                  title: cms.hero.title,
                  subtitle: cms.hero.subtitle,
                  ctaLabel: cms.hero.ctaLabel,
                  ctaLoadingLabel: cms.hero.ctaLoadingLabel,
                  badges: cms.hero.badges,
                }}
              />
            </div>
          </div>
        </section>
      );
    }

    if (key === "companias") {
      return (
        <div key="companias" {...(preview ? { "data-cms-section": "companias" } : {})}>
          <CompanyMarquee
            label={cms.companias.sectionLabel}
            companies={marqueeCompanies}
          />
        </div>
      );
    }

    if (key === "productor") {
      if (!cms.productor.enabled) return null;
      return (
        <section
          key="productor"
          className="about-band"
          {...(preview ? { "data-cms-section": "productor" } : {})}
        >
          <div className="container-mx about-band__inner">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={sanitizeImageUrl(cms.productor.foto, "/equipo/marcos-gonzalez.jpg")}
              alt={cms.productor.nombre}
            />
            <div>
              <p className="eyebrow">{cms.productor.eyebrow}</p>
              <h2 className="font-display text-2xl font-semibold text-navy sm:text-3xl">
                {cms.productor.title}
              </h2>
              <p className="mt-1 text-sm text-muted">{cms.productor.roleLine}</p>
            </div>
            <Link
              href={sanitizeHref(cms.productor.ctaHref, "/quienes-somos")}
              className="btn btn-outline"
            >
              {cms.productor.ctaLabel}
            </Link>
          </div>
        </section>
      );
    }

    if (key === "pillars") {
      if (!cms.pillars.enabled) return null;
      return (
        <section
          key="pillars"
          className="section-pillars"
          {...(preview ? { "data-cms-section": "pillars" } : {})}
        >
          <div className="container-mx py-20 sm:py-24">
            <Reveal>
              <SectionHeading
                eyebrow={cms.pillars.eyebrow}
                title={cms.pillars.title}
                description={cms.pillars.description}
                align="center"
              />
            </Reveal>

            <div className="mt-12 grid gap-5 sm:grid-cols-3">
              {enabledPillars.map((p, i) => (
                <Reveal key={p.id} delay={i * 80}>
                  <PillarCard
                    href={sanitizeHref(p.href, "/")}
                    icon={p.icon}
                    title={p.title}
                    text={p.text}
                    cta={p.cta}
                    tone={p.tone}
                  />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      );
    }

    if (key === "seguros") {
      if (!cms.seguros.enabled) return null;
      return (
        <section
          key="seguros"
          className="section-alt"
          {...(preview ? { "data-cms-section": "seguros" } : {})}
        >
          <div className="container-mx py-20 sm:py-24">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <Reveal>
                <SectionHeading
                  eyebrow={cms.seguros.eyebrow}
                  title={cms.seguros.title}
                  description={cms.seguros.description}
                />
              </Reveal>
              <Reveal delay={100}>
                <Link
                  href={sanitizeHref(cms.seguros.ctaHref, "/seguros")}
                  className="btn btn-outline shrink-0"
                >
                  {cms.seguros.ctaLabel}
                </Link>
              </Reveal>
            </div>

            <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {enabledSeguros.map((item, i) => (
                <Reveal key={item.slug} delay={i * 50}>
                  <Link href={sanitizeHref(item.href, "/seguros")} className="seguro-card group">
                    <span className="seguro-card__icon">
                      <Icon name={item.icon} />
                    </span>
                    <h3 className="seguro-card__title">{item.title}</h3>
                    <p className="seguro-card__text">{item.short}</p>
                    <span className="seguro-card__arrow">→</span>
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      );
    }

    if (key === "ctaBand") {
      if (!cms.ctaBand.enabled) return null;
      return (
        <section
          key="ctaBand"
          className="bg-atmosphere"
          {...(preview ? { "data-cms-section": "ctaBand" } : {})}
        >
          <div className="container-mx grid gap-12 py-20 sm:py-24 lg:grid-cols-[1fr_1.1fr] lg:items-start">
            <Reveal>
              <div>
                <SectionHeading
                  eyebrow={cms.ctaBand.eyebrow}
                  title={cms.ctaBand.title}
                  description={cms.ctaBand.description}
                />
                <p className="mt-6 text-sm text-muted">
                  {cms.ctaBand.emailPrefix}{" "}
                  <a
                    className="font-medium text-navy underline-offset-2 hover:underline"
                    href={`mailto:${cms.site.email}`}
                  >
                    {cms.site.email}
                  </a>
                </p>

                <ul className="mt-8 flex flex-col gap-3">
                  {cms.ctaBand.bullets.map((f) => (
                    <li key={f} className="flex items-center gap-2.5 text-sm text-muted">
                      <span className="h-1.5 w-1.5 rounded-full bg-teal" />
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>

            <Reveal delay={100}>
              <div className="surface p-6 sm:p-8">
                <p className="font-display text-2xl font-semibold text-navy">
                  {cms.ctaBand.cardTitle}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  {cms.ctaBand.cardDescription}
                </p>
                <Link
                  href={sanitizeHref(cms.ctaBand.cardCtaHref, "/contacto")}
                  className="btn btn-primary mt-6"
                >
                  {cms.ctaBand.cardCtaLabel}
                </Link>
              </div>
            </Reveal>
          </div>
        </section>
      );
    }

    if (key === "faqs") {
      if (!cms.faqs.homeEnabled) return null;
      return (
        <section
          key="faqs"
          className="border-t border-line/60 bg-cloud"
          {...(preview ? { "data-cms-section": "faqs" } : {})}
        >
          <div className="container-mx py-20 sm:py-24">
            <Reveal>
              <SectionHeading
                eyebrow={cms.faqs.homeEyebrow}
                title={cms.faqs.homeTitle}
                description={cms.faqs.homeDescription}
              />
            </Reveal>
            <div className="mt-10">
              <FaqAccordion items={cms.faqs.home} />
            </div>
          </div>
        </section>
      );
    }

    if (key.startsWith("custom:")) {
      const id = key.slice("custom:".length);
      const custom = customMap.get(id);
      if (!custom || !custom.enabled) return null;
      return (
        <CustomSectionBlock
          key={key}
          section={custom}
          dataAttr={preview ? `custom:${custom.id}` : undefined}
        />
      );
    }

    return null;
  };

  return <>{cms.homeSections.filter((s) => s.enabled).map((s) => renderSection(s.key))}</>;
}

function PillarCard({
  href,
  icon,
  title,
  text,
  cta,
  tone,
}: {
  href: string;
  icon: CmsIconName;
  title: string;
  text: string;
  cta: string;
  tone: "navy" | "teal" | "sky";
}) {
  const toneMap = {
    navy: "pillar-card--navy",
    teal: "pillar-card--teal",
    sky: "pillar-card--sky",
  };

  return (
    <Link href={href} className={`pillar-card group ${toneMap[tone]}`}>
      <div className="pillar-card__icon-wrap">
        <Icon name={icon} className="h-6 w-6" />
      </div>
      <h3 className="pillar-card__title">{title}</h3>
      <p className="pillar-card__text">{text}</p>
      <span className="pillar-card__link">
        {cta}
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden>
          <path
            d="M3 8h10M9 4l4 4-4 4"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
    </Link>
  );
}
