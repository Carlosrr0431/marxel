import Link from "next/link";
import { companias } from "@/lib/content";
import { CompanyMark, type CompanyMarkItem } from "./CompanyMark";

export function CompanyMarquee({
  label = "Compañías con las que cotizamos",
  companies,
}: {
  label?: string;
  companies?: CompanyMarkItem[];
}) {
  const list = companies?.length ? companies : companias;
  const loop = [...list, ...list];

  return (
    <section id="companias" className="company-marquee" aria-label="Compañías">
      <p className="company-marquee__label">{label}</p>
      <div className="company-marquee__viewport">
        <div className="company-track">
          {loop.map((company, index) => (
            <Link className="company-card" key={`${company.slug}-${index}`} href={`/companias#${company.slug}`}>
              <CompanyMark company={company} />
              <span>{company.name}</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
