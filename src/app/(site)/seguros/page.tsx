import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/SectionHeading";
import { Icon } from "@/components/Icon";
import { SanCristobalEmbed } from "@/components/SanCristobalEmbed";
import { FaqAccordion } from "@/components/FaqAccordion";
import { JsonLd } from "@/components/JsonLd";
import { sanitizeHref } from "@/lib/cms/schema";
import { getPublishedCms } from "@/lib/cms/store";
import { pageJsonLd, pageMetadata } from "@/lib/seo";

const TITLE = "Seguro de auto, moto y hogar en Salta";
const DESCRIPTION =
  "Cotizá online seguro de auto, moto, hogar y comercio con San Cristóbal a través de MARXEN en Salta. También ART, accidentes personales y mala praxis.";

export const metadata: Metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: "/seguros",
  keywords: [
    "seguro de auto Salta",
    "cotizar seguro San Cristóbal",
    "seguro de moto Salta",
    "seguro de hogar Salta",
    "MARXEN Seguros",
  ],
});

export default async function SegurosPage() {
  const cms = await getPublishedCms();
  const page = cms.pages.segurosPage;
  const activeSeguros = cms.seguros.items.filter((s) => s.enabled);

  return (
    <>
      <JsonLd
        data={pageJsonLd({
          path: "/seguros",
          title: TITLE,
          description: DESCRIPTION,
          crumbs: [
            { name: "Inicio", path: "/" },
            { name: "Seguros", path: "/seguros" },
          ],
          faqs: cms.faqs.seguros,
          service: { name: "Seguros patrimoniales", serviceType: "Insurance brokerage" },
        })}
      />
      <PageHero
        eyebrow={page.heroEyebrow}
        title={page.heroTitle}
        description={page.heroDescription}
        cta={{ href: sanitizeHref(page.heroCtaHref, "/seguro-de-auto"), label: page.heroCtaLabel }}
        crumbs={[
          { href: "/", label: "Inicio" },
          { href: "/seguros", label: "Seguros" },
        ]}
      />

      <section id="cotizar-online" className="scroll-mt-24 bg-cloud">
        <div className="container-mx py-10 sm:py-14">
          <p className="mb-6 text-sm text-muted">
            Atajos:{" "}
            <Link href="/seguro-de-auto" className="font-medium text-navy underline-offset-2 hover:underline">
              seguro de auto
            </Link>
            ,{" "}
            <Link href="/seguro-de-moto" className="font-medium text-navy underline-offset-2 hover:underline">
              moto
            </Link>{" "}
            y{" "}
            <Link href="/seguro-de-hogar" className="font-medium text-navy underline-offset-2 hover:underline">
              hogar
            </Link>
            .
          </p>
          <SanCristobalEmbed />
        </div>
      </section>

      <section className="border-t border-line/60 bg-mist/30">
        <div className="container-mx flex flex-col gap-5 py-14 sm:py-16 lg:gap-6 lg:py-20">
          <div className="max-w-2xl">
            <p className="eyebrow">{page.extraEyebrow}</p>
            <h2 className="mt-2 font-display text-2xl font-semibold text-navy sm:text-3xl">
              {page.extraTitle}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">{page.extraDescription}</p>
          </div>

          {activeSeguros.map((item, index) => (
            <article
              key={item.slug}
              id={item.slug}
              className="surface scroll-mt-28 grid gap-6 p-5 sm:p-7 lg:grid-cols-[0.85fr_1.35fr] lg:gap-10 lg:p-8"
            >
              <div className="flex flex-col justify-between rounded-2xl bg-mist/80 p-5 sm:p-6">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-white text-navy shadow-sm">
                  <Icon name={item.icon} />
                </span>
                <div className="mt-8">
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal">
                    {String(index + 1).padStart(2, "0")}
                  </p>
                  <h2 className="mt-2 font-display text-2xl font-semibold text-navy sm:text-3xl">
                    {item.title}
                  </h2>
                </div>
              </div>

              <div className="flex flex-col justify-center">
                <p className="text-base leading-relaxed text-muted">{item.description}</p>
                <ul className="mt-5 flex flex-wrap gap-2">
                  {item.highlights.map((h) => (
                    <li
                      key={h}
                      className="rounded-lg border border-line/80 bg-mist/60 px-3 py-1.5 text-xs font-medium text-navy"
                    >
                      {h}
                    </li>
                  ))}
                </ul>
                <div className="mt-7 flex flex-col gap-2 sm:flex-row">
                  <Link href={sanitizeHref(item.href, "/seguros")} className="btn btn-primary w-full sm:w-auto">
                    Cotizar online
                  </Link>
                  <Link
                    href={`/cotizar?interes=${encodeURIComponent(item.title)}`}
                    className="btn btn-secondary w-full sm:w-auto"
                  >
                    Pedir asesoramiento
                  </Link>
                </div>
              </div>
            </article>
          ))}

          <div className="mt-6">
            <h2 className="mb-4 font-display text-2xl font-semibold text-navy sm:text-3xl">
              {page.faqTitle}
            </h2>
            <FaqAccordion items={cms.faqs.seguros} />
          </div>
        </div>
      </section>
    </>
  );
}
