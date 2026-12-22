import type { Metadata } from "next";
import Link from "next/link";
import { CompanyMark } from "@/components/CompanyMark";
import { JsonLd } from "@/components/JsonLd";
import { PageHero } from "@/components/SectionHeading";
import { sanitizeHref } from "@/lib/cms/schema";
import { getPublishedCms } from "@/lib/cms/store";
import { itemListNode, pageJsonLd, pageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const cms = await getPublishedCms();
  const list = cms.companias.items.filter((c) => c.enabled);
  return pageMetadata({
    title: `${cms.companias.pageTitle} | Productor ${cms.site.name}`,
    description: cms.companias.pageDescription,
    path: "/companias",
    keywords: list.flatMap((company) => [company.name, ...company.searches]),
  });
}

export default async function CompaniasPage() {
  const cms = await getPublishedCms();
  const { companias, site } = cms;
  const activeCompanies = companias.items.filter((c) => c.enabled);
  const wa = `https://wa.me/${site.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(
    `Hola ${site.name}, quiero cotizar con una compañía.`
  )}`;

  return (
    <>
      <JsonLd
        data={pageJsonLd({
          path: "/companias",
          title: `${companias.pageTitle} | Productor ${site.name}`,
          description: companias.pageDescription,
          crumbs: [
            { name: "Inicio", path: "/" },
            { name: "Compañías", path: "/companias" },
          ],
          faqs: [
            {
              q: "¿MARXEN es Sancor, San Cristóbal o Prevención Salud?",
              a: `No. ${site.name} es el productor asesor en Salta Capital. Esas compañías emiten la póliza o el plan.`,
            },
            {
              q: "¿Dónde cotizo San Cristóbal, SMG o Sancor en Salta?",
              a: `En marxen.com.ar. El auto se cotiza en el inicio con San Cristóbal y SMG. El resto de las compañías se pide por WhatsApp al ${site.phoneLocal}.`,
            },
          ],
          extra: [
            itemListNode({
              name: `Compañías con las que trabaja ${site.name} en Salta`,
              items: activeCompanies.map((company) => ({
                name: `${company.name} en Salta`,
                path: `/companias#${company.slug}`,
              })),
            }),
          ],
        })}
      />
      <PageHero
        eyebrow={companias.pageEyebrow}
        title={companias.pageTitle}
        description={companias.pageDescription}
        crumbs={[
          { href: "/", label: "Inicio" },
          { href: "/companias", label: "Compañías" },
        ]}
      />
      <section className="bg-cloud">
        <div className="container-mx grid gap-4 py-14 sm:py-16">
          {activeCompanies.map((company) => (
            <article id={company.slug} key={company.slug} className="surface scroll-mt-24 p-6">
              <div className="flex items-center gap-4">
                {company.logo ? (
                  <CompanyMark company={{ slug: company.slug, name: company.name, logo: company.logo }} />
                ) : null}
                <h2 className="font-display text-2xl font-semibold text-navy">{company.name} en Salta</h2>
              </div>
              <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted">{company.description}</p>
              {company.href && company.hrefLabel ? (
                <Link
                  href={sanitizeHref(company.href, "/contacto")}
                  className="mt-4 inline-flex text-sm font-semibold text-navy underline-offset-4 hover:underline"
                >
                  {company.hrefLabel}
                </Link>
              ) : null}
            </article>
          ))}
          <p className="text-sm text-muted">
            Zona: {site.location} Teléfono {site.phoneLocal}.{" "}
            <a href={wa} className="font-semibold text-navy underline-offset-4 hover:underline">
              Escribir por WhatsApp
            </a>
            .
          </p>
        </div>
      </section>
    </>
  );
}
