import type { Metadata } from "next";
import Link from "next/link";
import { PageHero, SectionHeading } from "@/components/SectionHeading";
import { Icon } from "@/components/Icon";
import { FaqAccordion } from "@/components/FaqAccordion";
import { JsonLd } from "@/components/JsonLd";
import { GoAssistanceQuote } from "@/components/GoAssistanceQuote";
import { sanitizeHref } from "@/lib/cms/schema";
import { getPublishedCms } from "@/lib/cms/store";
import { pageJsonLd, pageMetadata } from "@/lib/seo";

const TITLE = "Seguro de viaje y asistencia al viajero en Salta";
const DESCRIPTION =
  "Contratá seguro de viaje y asistencia al viajero desde Salta: cobertura médica internacional, Schengen, equipaje y asistencia 24 hs con MARXEN.";

export const metadata: Metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: "/viajero",
  keywords: [
    "seguro de viaje Salta",
    "asistencia al viajero",
    "asistencia al viajero Salta",
    "seguro de viaje Schengen",
    "GoAssistance",
    "MARXEN Viajero",
  ],
});

export default async function ViajeroPage() {
  const cms = await getPublishedCms();
  const page = cms.pages.viajero;

  return (
    <>
      <JsonLd
        data={pageJsonLd({
          path: "/viajero",
          title: TITLE,
          description: DESCRIPTION,
          crumbs: [
            { name: "Inicio", path: "/" },
            { name: "Viajero", path: "/viajero" },
          ],
          faqs: cms.faqs.viajero,
          service: { name: "Seguro de viaje y asistencia al viajero", serviceType: "Travel insurance" },
        })}
      />
      <PageHero
        eyebrow={page.heroEyebrow}
        title={page.heroTitle}
        description={page.heroDescription}
        cta={{
          href: sanitizeHref(page.heroCtaHref, "#cotizar-viajero"),
          label: page.heroCtaLabel,
        }}
        crumbs={[
          { href: "/", label: "Inicio" },
          { href: "/viajero", label: "Viajero" },
        ]}
      />

      <GoAssistanceQuote />

      <section className="bg-cloud">
        <div className="container-mx py-14 sm:py-16 lg:py-20">
          <div className="grid items-center gap-10 lg:grid-cols-[1fr_1.05fr]">
            <div>
              <SectionHeading
                eyebrow={page.whyEyebrow}
                title={page.whyTitle}
                description={page.whyDescription}
              />
              <ul className="mt-6 flex flex-col gap-3 text-sm text-muted">
                {page.whyBullets.map((item) => (
                  <li key={item} className="flex gap-2">
                    <span className="text-teal">✓</span>
                    {item}
                  </li>
                ))}
              </ul>
              <Link
                href="/guias/seguro-de-viaje-schengen"
                className="mt-6 inline-flex text-sm font-semibold text-navy underline-offset-4 hover:underline"
              >
                Guía: seguro de viaje Schengen desde Salta →
              </Link>
            </div>

            <div className="viajero-panel">
              <Icon name="plane" className="h-10 w-10 text-white" />
              <p className="mt-6 whitespace-pre-line font-display text-3xl font-semibold leading-tight">
                {page.panelTitle}
              </p>
              <p className="mt-3 max-w-sm text-sm leading-relaxed text-white/80">
                {page.panelText}
              </p>
            </div>
          </div>

          <div className="mt-16">
            <SectionHeading
              eyebrow={page.partnersEyebrow}
              title={page.partnersTitle}
              description={page.partnersDescription}
            />
            <div className="mt-8 grid gap-4 sm:grid-cols-2 sm:gap-5">
              {page.partners.map((p) => (
                <article key={p.id} className="surface p-6 sm:p-7">
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal">
                    {p.tag}
                  </p>
                  <h3 className="mt-2 font-display text-2xl font-semibold text-navy">
                    {p.name}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted">{p.text}</p>
                </article>
              ))}
            </div>
          </div>

          <div className="mt-14 rounded-[1.5rem] border border-line/80 bg-mist/50 px-6 py-8 text-center sm:px-10">
            <p className="font-display text-2xl font-semibold text-navy">{page.ctaTitle}</p>
            <p className="mx-auto mt-2 max-w-lg text-sm text-muted">{page.ctaText}</p>
            <Link href={sanitizeHref(page.ctaHref, "#cotizar-viajero")} className="btn btn-primary mt-6">
              {page.ctaLabel}
            </Link>
          </div>

          <div className="mt-14">
            <SectionHeading eyebrow={page.faqEyebrow} title={page.faqTitle} />
            <div className="mt-8">
              <FaqAccordion items={cms.faqs.viajero} />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
