import Link from "next/link";
import { Icon } from "@/components/Icon";
import { Reveal } from "@/components/Reveal";
import { SectionHeading } from "@/components/SectionHeading";
import type { CmsCustomSection } from "@/lib/cms/schema";
import { sanitizeHref, sanitizeImageUrl } from "@/lib/cms/schema";

const SURFACE_CLASSES: Record<CmsCustomSection["surface"], string> = {
  cloud: "bg-cloud border-t border-line/60",
  mist: "bg-mist/55 border-t border-line/60",
  atmosphere: "bg-atmosphere border-t border-line/60",
  navy: "bg-[linear-gradient(135deg,var(--navy-deep)_0%,var(--navy)_58%,var(--blue)_100%)] text-white",
};

export function CustomSectionBlock({
  section,
  dataAttr,
}: {
  section: CmsCustomSection;
  dataAttr?: string;
}) {
  if (!section.enabled) return null;

  const isDark = section.surface === "navy";
  const ctaHref = sanitizeHref(section.ctaHref, "/contacto");
  const imgUrl = sanitizeImageUrl(section.imageUrl, "");

  return (
    <section
      className={SURFACE_CLASSES[section.surface]}
      {...(dataAttr ? { "data-cms-section": dataAttr } : {})}
    >
      <div className="container-mx py-16 sm:py-20">
        {section.type === "banner" ? (
          <Reveal>
            <div
              className={`flex flex-col items-start justify-between gap-6 rounded-[1.75rem] p-7 sm:p-10 lg:flex-row lg:items-center ${
                isDark
                  ? "border border-white/15 bg-white/8 backdrop-blur"
                  : "surface"
              }`}
            >
              <div className="max-w-2xl">
                {section.eyebrow ? (
                  <p className={`eyebrow mb-2 ${isDark ? "!text-[var(--sky)]" : ""}`}>
                    {section.eyebrow}
                  </p>
                ) : null}
                <h2
                  className={`font-display text-2xl font-semibold sm:text-3xl ${
                    isDark ? "text-white" : "text-navy"
                  }`}
                >
                  {section.title}
                </h2>
                {section.description ? (
                  <p
                    className={`mt-3 text-sm leading-relaxed sm:text-base ${
                      isDark ? "text-white/80" : "text-muted"
                    }`}
                  >
                    {section.description}
                  </p>
                ) : null}
              </div>
              {section.ctaLabel ? (
                <Link
                  href={ctaHref}
                  className={`btn btn-lg shrink-0 ${
                    isDark
                      ? "!bg-white !text-[var(--navy)] hover:!bg-mist"
                      : "btn-primary"
                  }`}
                >
                  {section.ctaLabel}
                </Link>
              ) : null}
            </div>
          </Reveal>
        ) : null}

        {section.type === "stats" ? (
          <Reveal>
            {section.title || section.eyebrow || section.description ? (
              <div className="mb-10 max-w-2xl">
                {section.eyebrow ? (
                  <p className={`eyebrow mb-2 ${isDark ? "!text-[var(--sky)]" : ""}`}>
                    {section.eyebrow}
                  </p>
                ) : null}
                {section.title ? (
                  <h2
                    className={`font-display text-3xl font-semibold sm:text-4xl ${
                      isDark ? "text-white" : "text-navy"
                    }`}
                  >
                    {section.title}
                  </h2>
                ) : null}
                {section.description ? (
                  <p className={`mt-3 text-base ${isDark ? "text-white/80" : "text-muted"}`}>
                    {section.description}
                  </p>
                ) : null}
              </div>
            ) : null}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {section.items.map((item) => (
                <div
                  key={item.id}
                  className={`rounded-2xl p-6 ${
                    isDark
                      ? "border border-white/15 bg-white/10 backdrop-blur"
                      : "surface"
                  }`}
                >
                  <p
                    className={`font-display text-3xl font-bold tracking-tight sm:text-4xl ${
                      isDark ? "text-white" : "text-navy"
                    }`}
                  >
                    {item.value || "—"}
                  </p>
                  <p
                    className={`mt-1.5 text-sm font-semibold ${
                      isDark ? "text-[var(--sky)]" : "text-teal"
                    }`}
                  >
                    {item.title}
                  </p>
                  {item.text ? (
                    <p
                      className={`mt-2 text-xs leading-relaxed ${
                        isDark ? "text-white/75" : "text-muted"
                      }`}
                    >
                      {item.text}
                    </p>
                  ) : null}
                </div>
              ))}
            </div>
          </Reveal>
        ) : null}

        {section.type === "testimonials" ? (
          <Reveal>
            <div className="mx-auto mb-10 max-w-2xl text-center">
              {section.eyebrow ? (
                <p className={`eyebrow mb-2 ${isDark ? "!text-[var(--sky)]" : ""}`}>
                  {section.eyebrow}
                </p>
              ) : null}
              {section.title ? (
                <h2
                  className={`font-display text-3xl font-semibold sm:text-4xl ${
                    isDark ? "text-white" : "text-navy"
                  }`}
                >
                  {section.title}
                </h2>
              ) : null}
              {section.description ? (
                <p className={`mt-3 text-base ${isDark ? "text-white/80" : "text-muted"}`}>
                  {section.description}
                </p>
              ) : null}
            </div>
            <div className="grid gap-5 md:grid-cols-3">
              {section.items.map((item) => (
                <blockquote
                  key={item.id}
                  className={`flex flex-col justify-between rounded-2xl p-6 ${
                    isDark
                      ? "border border-white/15 bg-white/10 backdrop-blur"
                      : "surface"
                  }`}
                >
                  <div>
                    <p className={`mb-3 text-sm tracking-widest ${isDark ? "text-[var(--sky)]" : "text-[var(--gold)]"}`}>
                      {item.value || "★★★★★"}
                    </p>
                    <p
                      className={`text-sm leading-relaxed ${
                        isDark ? "text-white/90" : "text-ink"
                      }`}
                    >
                      “{item.text}”
                    </p>
                  </div>
                  <footer className="mt-5 border-t border-current/10 pt-4">
                    <p className={`text-sm font-semibold ${isDark ? "text-white" : "text-navy"}`}>
                      {item.author || item.title}
                    </p>
                    {item.role ? (
                      <p className={`text-xs ${isDark ? "text-white/70" : "text-muted"}`}>
                        {item.role}
                      </p>
                    ) : null}
                  </footer>
                </blockquote>
              ))}
            </div>
          </Reveal>
        ) : null}

        {section.type === "features" ? (
          <Reveal>
            <div className="mb-10 max-w-2xl">
              {isDark ? (
                <>
                  {section.eyebrow ? <p className="eyebrow mb-2 !text-[var(--sky)]">{section.eyebrow}</p> : null}
                  {section.title ? <h2 className="font-display text-3xl font-semibold text-white sm:text-4xl">{section.title}</h2> : null}
                  {section.description ? <p className="mt-3 text-base text-white/80">{section.description}</p> : null}
                </>
              ) : (
                <SectionHeading
                  eyebrow={section.eyebrow}
                  title={section.title}
                  description={section.description}
                />
              )}
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {section.items.map((item) => (
                <div
                  key={item.id}
                  className={`rounded-2xl p-6 ${
                    isDark
                      ? "border border-white/15 bg-white/10 backdrop-blur"
                      : "surface"
                  }`}
                >
                  <span
                    className={`mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl ${
                      isDark
                        ? "bg-white/15 text-[var(--sky)]"
                        : "bg-mist text-navy"
                    }`}
                  >
                    <Icon name={item.icon} className="h-5 w-5" />
                  </span>
                  <h3 className={`font-display text-lg font-semibold ${isDark ? "text-white" : "text-navy"}`}>
                    {item.title}
                  </h3>
                  <p className={`mt-2 text-sm leading-relaxed ${isDark ? "text-white/75" : "text-muted"}`}>
                    {item.text}
                  </p>
                </div>
              ))}
            </div>
            {section.ctaLabel ? (
              <div className="mt-8">
                <Link
                  href={ctaHref}
                  className={`btn ${isDark ? "!bg-white !text-[var(--navy)]" : "btn-primary"}`}
                >
                  {section.ctaLabel}
                </Link>
              </div>
            ) : null}
          </Reveal>
        ) : null}

        {section.type === "split" ? (
          <Reveal>
            <div className="grid items-center gap-10 lg:grid-cols-2">
              <div className={section.imagePosition === "left" ? "lg:order-2" : ""}>
                {section.eyebrow ? (
                  <p className={`eyebrow mb-2 ${isDark ? "!text-[var(--sky)]" : ""}`}>
                    {section.eyebrow}
                  </p>
                ) : null}
                <h2
                  className={`font-display text-3xl font-semibold sm:text-4xl ${
                    isDark ? "text-white" : "text-navy"
                  }`}
                >
                  {section.title}
                </h2>
                {section.description ? (
                  <p
                    className={`mt-4 whitespace-pre-line text-base leading-relaxed ${
                      isDark ? "text-white/80" : "text-muted"
                    }`}
                  >
                    {section.description}
                  </p>
                ) : null}
                {section.items.length ? (
                  <ul className="mt-6 space-y-2.5">
                    {section.items.map((item) => (
                      <li
                        key={item.id}
                        className={`flex items-start gap-2.5 text-sm ${
                          isDark ? "text-white/85" : "text-ink"
                        }`}
                      >
                        <span className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${isDark ? "bg-[var(--sky)]" : "bg-teal"}`} />
                        <span>
                          {item.title ? <strong>{item.title}: </strong> : null}
                          {item.text}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : null}
                {section.ctaLabel ? (
                  <Link
                    href={ctaHref}
                    className={`btn btn-lg mt-7 ${
                      isDark ? "!bg-white !text-[var(--navy)]" : "btn-primary"
                    }`}
                  >
                    {section.ctaLabel}
                  </Link>
                ) : null}
              </div>
              <div className={section.imagePosition === "left" ? "lg:order-1" : ""}>
                {imgUrl ? (
                  <div className="overflow-hidden rounded-[1.75rem] border border-line/60 shadow-[var(--shadow-lift)]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={imgUrl}
                      alt={section.imageAlt || section.title}
                      className="h-full max-h-[26rem] w-full object-cover"
                    />
                  </div>
                ) : (
                  <div
                    className={`flex min-h-[16rem] items-center justify-center rounded-[1.75rem] border border-dashed p-8 text-center text-sm ${
                      isDark
                        ? "border-white/25 bg-white/5 text-white/60"
                        : "border-line bg-white text-muted"
                    }`}
                  >
                    Elegí una imagen para este bloque desde el CMS
                  </div>
                )}
              </div>
            </div>
          </Reveal>
        ) : null}
      </div>
    </section>
  );
}
