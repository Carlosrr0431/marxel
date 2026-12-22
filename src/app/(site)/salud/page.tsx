import type { Metadata } from "next";
import Link from "next/link";
import { PageHero, SectionHeading } from "@/components/SectionHeading";
import { FaqAccordion } from "@/components/FaqAccordion";
import { QuoteForm } from "@/components/QuoteForm";
import { PlanesComparador } from "@/components/PlanesComparador";
import { JsonLd } from "@/components/JsonLd";
import { sanitizeHref } from "@/lib/cms/schema";
import { getPublishedCms } from "@/lib/cms/store";
import { pageJsonLd, pageMetadata } from "@/lib/seo";

const TITLE = "Prepaga, obra social y seguro de salud en Salta";
const DESCRIPTION =
  "Prepaga y seguro de salud en Salta con MARXEN: planes de Prevención Salud, cartilla médica y derivación de aportes de obra social.";

export const metadata: Metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: "/salud",
  keywords: [
    "prepaga Salta",
    "seguro de salud Salta",
    "medicina prepaga Salta",
    "Prevención Salud",
    "plan A2",
    "plan A4",
    "derivar aportes monotributo",
    "obra social Salta",
    "derivar obra social",
    "MARXEN Salud",
  ],
});

export default async function SaludPage() {
  const cms = await getPublishedCms();
  const page = cms.pages.salud;
  const faqGroups = cms.faqs.salud;
  const flatFaqs = faqGroups.flatMap((bloque) => bloque.items);

  return (
    <>
      <JsonLd
        data={pageJsonLd({
          path: "/salud",
          title: TITLE,
          description: DESCRIPTION,
          crumbs: [
            { name: "Inicio", path: "/" },
            { name: "Salud", path: "/salud" },
          ],
          faqs: flatFaqs,
          service: { name: "Medicina prepaga", serviceType: "Health insurance" },
        })}
      />
      <PageHero
        eyebrow={page.heroEyebrow}
        title={page.heroTitle}
        description={page.heroDescription}
        cta={{ href: sanitizeHref(page.heroCtaHref, "#planes-a2-a4"), label: page.heroCtaLabel }}
        crumbs={[
          { href: "/", label: "Inicio" },
          { href: "/salud", label: "Salud" },
        ]}
      />

      <section
        id="planes-a2-a4"
        className="scroll-mt-24 border-b border-line/70 bg-atmosphere"
      >
        <div className="container-mx py-14 sm:py-16 lg:py-20">
          <SectionHeading
            eyebrow={page.comparadorEyebrow}
            title={page.comparadorTitle}
            description={page.comparadorDescription}
          />
          <div className="mt-8 sm:mt-10">
            <PlanesComparador />
          </div>
          <p className="mt-8 text-center text-xs leading-relaxed text-muted">
            Información orientativa según folletos de Prevención Salud. Topes y
            reintegros se confirman al cotizar. Prestaciones sujetas a auditoría.{" "}
            <Link
              href="/guias/prepaga-en-salta"
              className="font-medium text-navy underline-offset-2 hover:underline"
            >
              Guía para elegir prepaga en Salta
            </Link>
            .
          </p>
        </div>
      </section>

      <section className="border-b border-line/70 bg-cloud">
        <div className="container-mx py-14 sm:py-16 lg:py-20">
          <SectionHeading
            eyebrow={page.planesEyebrow}
            title={page.planesTitle}
            description={page.planesDescription}
          />

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
            {page.planes.map((plan) => (
              <article key={plan.id} className="surface flex flex-col p-6">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal">
                  Línea {plan.linea}
                </p>
                <h3 className="mt-2 font-display text-2xl font-semibold text-navy">
                  {plan.planes}
                </h3>
                <p className="mt-2 text-sm text-muted">{plan.ideal}</p>
                <ul className="mt-5 flex flex-col gap-2.5">
                  {plan.puntos.map((p) => (
                    <li key={p} className="flex gap-2 text-sm text-ink/85">
                      <span className="text-teal">✓</span>
                      {p}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>

          <p className="mt-6 text-sm text-muted">
            Cartilla médica en Salta (planes A2 y A4):{" "}
            <Link
              href="/salud/cartilla-medica"
              className="font-medium text-navy underline-offset-2 hover:underline"
            >
              marxen.com.ar/salud/cartilla-medica
            </Link>
            . Cartilla oficial de Prevención Salud:{" "}
            <a
              href="https://www.prevencionsalud.com.ar/cartilla-medica"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-navy underline-offset-2 hover:underline"
            >
              prevencionsalud.com.ar/cartilla-medica
            </a>
            .
          </p>
        </div>
      </section>

      <section id="obra-social" className="scroll-mt-24 bg-mist/40">
        <div className="container-mx py-14 sm:py-16 lg:py-20">
          <SectionHeading
            eyebrow={page.obraSocialEyebrow}
            title={page.obraSocialTitle}
            description={page.obraSocialDescription}
          />
          <div className="mt-10 grid gap-4 md:grid-cols-3 md:gap-5">
            {page.modalidades.map((m) => (
              <article key={m.id} className="surface p-6">
                <h3 className="font-display text-lg font-semibold text-navy">
                  {m.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{m.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-line/70 bg-cloud">
        <div className="container-mx py-14 sm:py-16 lg:py-20">
          <SectionHeading
            eyebrow={page.faqEyebrow}
            title={page.faqTitle}
            description={page.faqDescription}
          />

          <div className="mt-10 flex flex-col gap-10">
            {faqGroups.map((bloque) => (
              <div key={bloque.id}>
                <h3 className="mb-4 font-display text-xl font-semibold text-navy">
                  {bloque.titulo}
                </h3>
                <FaqAccordion items={bloque.items} />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-atmosphere">
        <div className="container-mx grid gap-10 py-14 sm:py-16 lg:grid-cols-2 lg:items-start lg:py-20">
          <div>
            <SectionHeading
              title="Pedí tu cotización de salud"
              description="Completá nombre, provincia, edad y celular. Te contactamos para armar la propuesta A2, A4 u otro plan."
            />
            <Link
              href="/cotizar?interes=Prevención%20Salud"
              className="mt-6 inline-flex text-sm font-semibold text-navy underline-offset-4 hover:underline"
            >
              Ir al formulario completo →
            </Link>
          </div>
          <QuoteForm defaultInterest="Prevención Salud" compact />
        </div>
      </section>
    </>
  );
}
