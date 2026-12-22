import type { Metadata } from "next";
import Link from "next/link";
import { CompanyMark } from "@/components/CompanyMark";
import { JsonLd } from "@/components/JsonLd";
import { sanitizeHref, sanitizeImageUrl } from "@/lib/cms/schema";
import { getPublishedCms } from "@/lib/cms/store";
import { pageJsonLd, pageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const cms = await getPublishedCms();
  return pageMetadata({
    title: `Quiénes somos | ${cms.productor.nombre}, ${cms.productor.rol.toLowerCase()}`,
    description: `${cms.productor.nombre} es ${cms.productor.rol.toLowerCase()} en Salta, matrícula ${cms.productor.matricula}. Conocé las compañías con las que trabaja ${cms.site.name}.`,
    path: "/quienes-somos",
  });
}

export default async function QuienesSomosPage() {
  const cms = await getPublishedCms();
  const { productor, site, pages, companias } = cms;
  const wa = `https://wa.me/${site.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(
    `Hola ${productor.nombre.split(" ")[0] || "MARXEN"}, quiero asesoramiento.`
  )}`;
  const activeCompanies = companias.items.filter((c) => c.enabled && c.logo);
  const title = `Quiénes somos | ${productor.nombre}, ${productor.rol.toLowerCase()}`;
  const description = `${productor.nombre} es ${productor.rol.toLowerCase()} en Salta, matrícula ${productor.matricula}. Conocé las compañías con las que trabaja ${site.name}.`;

  return (
    <>
      <JsonLd
        data={pageJsonLd({
          path: "/quienes-somos",
          title,
          description,
          crumbs: [
            { name: "Inicio", path: "/" },
            { name: "Quiénes somos", path: "/quienes-somos" },
          ],
        })}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Person",
          name: productor.nombre,
          jobTitle: productor.rol,
          identifier: productor.matricula,
          image: `https://www.marxen.com.ar${sanitizeImageUrl(productor.foto, "/equipo/marcos-gonzalez.jpg")}`,
          telephone: site.phone,
          email: site.email,
          address: site.location,
          worksFor: { "@type": "Organization", name: site.name, url: "https://www.marxen.com.ar" },
        }}
      />

      <section className="about-hero">
        <div className="container-mx about-hero__grid">
          <figure className="about-portrait">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={sanitizeImageUrl(productor.foto, "/equipo/marcos-gonzalez.jpg")}
              alt={`${productor.nombre}, ${productor.rol}`}
            />
            <figcaption>
              <span>Matrícula</span>
              <strong>{productor.matricula}</strong>
            </figcaption>
          </figure>

          <div>
            <p className="eyebrow">{pages.quienesSomos.eyebrow}</p>
            <h1 className="about-hero__name">{productor.nombre}</h1>
            <p className="about-hero__role">{productor.rol}</p>
            <p className="about-hero__text">{productor.bio}</p>
            <dl className="about-facts">
              <div>
                <dt>Matrícula</dt>
                <dd>{productor.matricula}</dd>
              </div>
              <div>
                <dt>{pages.quienesSomos.zonaLabel}</dt>
                <dd>{pages.quienesSomos.zonaValue}</dd>
              </div>
              <div>
                <dt>Contacto</dt>
                <dd>
                  <Link href="/contacto">Más información</Link>
                </dd>
              </div>
            </dl>
            <div className="about-hero__actions">
              <Link href="/contacto" className="btn btn-primary">
                {pages.quienesSomos.ctaPrimaryLabel}
              </Link>
              <a href={wa} className="btn btn-secondary" target="_blank" rel="noopener noreferrer">
                {pages.quienesSomos.ctaWhatsappLabel}
              </a>
              <Link href="/#cotizar-auto" className="btn btn-outline">
                {pages.quienesSomos.ctaQuoteLabel}
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-cloud" aria-labelledby="companias-marcos">
        <div className="container-mx py-16 sm:py-20">
          <p className="eyebrow">{pages.quienesSomos.companiesEyebrow}</p>
          <h2 id="companias-marcos" className="mt-3 font-display text-3xl font-semibold text-navy">
            {pages.quienesSomos.companiesTitle}
          </h2>
          <p className="mt-3 max-w-xl text-muted">
            {pages.quienesSomos.companiesDescription}
          </p>
          <ul className="about-companies">
            {activeCompanies.map((company) => (
              <li key={company.slug}>
                <CompanyMark company={{ slug: company.slug, name: company.name, logo: company.logo }} />
                <Link href={`/companias#${company.slug}`}>{company.name} en Salta</Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
