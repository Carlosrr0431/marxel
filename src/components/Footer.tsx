import Link from "next/link";
import { Logo } from "./Logo";
import { site, navLinks, seoLinks } from "@/lib/content";
import { sanitizeHref, type CmsFooterSection, type CmsSiteSection } from "@/lib/cms/schema";

const AUTOGESTION = "https://autogestion.sancristobal.com.ar";
const ASISTENCIA = "08102228887";

export function Footer({
  cmsFooter,
  cmsSite,
  logoSrc,
}: {
  cmsFooter?: CmsFooterSection;
  cmsSite?: CmsSiteSection;
  logoSrc?: string;
} = {}) {
  const s = cmsSite || site;
  const waMsg = cmsSite?.whatsappMessage || "Hola MARXEN, quiero asesoramiento.";
  const wa = `https://wa.me/${s.whatsapp.replace(/\D/g, "") || site.whatsapp}?text=${encodeURIComponent(
    waMsg
  )}`;

  const bajaEnabled = cmsFooter ? cmsFooter.bajaEnabled : true;
  const bajaTitle = cmsFooter?.bajaTitle || "¿Querés dar de baja tu póliza?";
  const bajaDesc =
    cmsFooter?.bajaDescription ||
    "Podés cancelar tu cobertura cuando lo necesites. Te ayudamos con el trámite, sin vueltas.";
  const bajaCtaLabel = cmsFooter?.bajaCtaLabel || "Más info aquí";
  const bajaCtaHref = sanitizeHref(cmsFooter?.bajaCtaHref, "/contacto");

  const brandHeading = cmsFooter?.brandHeading || "MARXEN Seguros";
  const whatsappCtaLabel = cmsFooter?.whatsappCtaLabel || "Escribinos por WhatsApp";
  const interestHeading = cmsFooter?.interestHeading || "Link de interés";
  const seoHeading = cmsFooter?.seoHeading || "Cotizar en Salta";
  const autogestionHeading = cmsFooter?.autogestionHeading || "Autogestión";
  const asistenciaLabel = cmsFooter?.asistenciaLabel || "Asistencia 24hs:";
  const asistenciaPhone = cmsFooter?.asistenciaPhone || "0810 222 8887";
  const asistenciaHref = `tel:${asistenciaPhone.replace(/\D/g, "") || ASISTENCIA}`;
  const autogestionCtaLabel = cmsFooter?.autogestionCtaLabel || "Acceso al Sitio del Asegurado";
  const autogestionUrl = sanitizeHref(cmsFooter?.autogestionUrl, AUTOGESTION);
  const legalText =
    cmsFooter?.legalText ||
    "Productor asesor en Salta. No es aseguradora. Pólizas de auto, moto y hogar: San Cristóbal Seguros (SSN 0192). Reclamos:";
  const ssnLabel = cmsFooter?.ssnLabel || "SSN";
  const ssnUrl = sanitizeHref(cmsFooter?.ssnUrl, "https://www.argentina.gob.ar/ssn");
  const copyrightName = cmsFooter?.copyrightName || s.name;

  const interestList = (cmsFooter?.interestLinks?.length ? cmsFooter.interestLinks : navLinks).filter(
    (l) => !("enabled" in l) || l.enabled !== false
  );
  const seoList = (cmsFooter?.seoLinks?.length ? cmsFooter.seoLinks : seoLinks).filter(
    (l) => !("enabled" in l) || l.enabled !== false
  );

  return (
    <>
      {bajaEnabled ? (
        <section className="baja-band">
          <div className="container-mx py-14 sm:py-16">
            <h2 className="font-display text-2xl font-semibold text-ink sm:text-3xl">
              {bajaTitle}
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-base text-muted">{bajaDesc}</p>
            <Link href={bajaCtaHref} className="btn btn-primary btn-lg mt-7">
              {bajaCtaLabel}
            </Link>
          </div>
        </section>
      ) : null}

      <footer className="site-footer">
        <div className="container-mx grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="footer-heading uppercase">{brandHeading}</p>
            <Logo href="/" className="mt-4" srcOverride={logoSrc} altOverride={s.lockup} />
            <a href={wa} target="_blank" rel="noopener noreferrer" className="btn btn-outline mt-5">
              <WhatsAppIcon />
              {whatsappCtaLabel}
            </a>
            <div className="footer-socials">
              <a
                href={sanitizeHref(s.instagram, site.instagram)}
                target="_blank"
                rel="noopener noreferrer"
                className="footer-social"
              >
                <InstagramIcon />
                Instagram
              </a>
              <a
                href={sanitizeHref(s.facebook, site.facebook)}
                target="_blank"
                rel="noopener noreferrer"
                className="footer-social"
              >
                <FacebookIcon />
                Facebook
              </a>
            </div>
            <address className="mt-4 not-italic">
              <p className="text-sm text-muted">{s.location}</p>
              <p className="mt-2 text-sm text-muted">
                Google Maps:{" "}
                <a
                  href={sanitizeHref(s.mapsUrl, site.mapsUrl)}
                  className="footer-link"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {s.name} Salta
                </a>
              </p>
              <p className="mt-2 text-sm text-muted">
                E-mail:{" "}
                <a href={`mailto:${s.email}`} className="footer-link">
                  {s.email}
                </a>
              </p>
              <p className="mt-2 text-sm text-muted">
                Marcos:{" "}
                <a href={`tel:${s.phone.replace(/\s/g, "")}`} className="footer-link">
                  {s.phone}
                </a>
              </p>
              <p className="mt-2 text-sm text-muted">
                WhatsApp:{" "}
                <a href={wa} className="footer-link" target="_blank" rel="noopener noreferrer">
                  {s.phoneLocal}
                </a>
              </p>
            </address>
          </div>

          <div>
            <p className="footer-heading">{interestHeading}</p>
            <ul className="mt-4 flex flex-col gap-2.5">
              {interestList.map((link) => (
                <li key={link.href + link.label}>
                  <Link href={sanitizeHref(link.href, "/")} className="footer-link text-sm">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="footer-heading">{seoHeading}</p>
            <ul className="mt-4 flex flex-col gap-2.5">
              {seoList.map((link) => (
                <li key={link.href + link.label}>
                  <Link href={sanitizeHref(link.href, "/")} className="footer-link text-sm">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="footer-heading">{autogestionHeading}</p>
            <p className="mt-4 text-sm text-muted">
              {asistenciaLabel}{" "}
              <a href={asistenciaHref} className="footer-link">
                {asistenciaPhone}
              </a>
            </p>
            <a
              href={autogestionUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-outline mt-5"
            >
              {autogestionCtaLabel}
            </a>
          </div>
        </div>

        <div className="border-t border-line">
          <div className="container-mx flex flex-col gap-2 py-5 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
            <p>
              © {new Date().getFullYear()} {copyrightName}
            </p>
            <p className="max-w-xl sm:text-right">
              {legalText}{" "}
              <a
                href={ssnUrl}
                className="footer-link"
                target="_blank"
                rel="noopener noreferrer"
              >
                {ssnLabel}
              </a>
              .
            </p>
            <p className="flex flex-wrap gap-3">
              <Link href="/mapa-del-sitio" className="footer-link">
                Mapa del sitio
              </Link>
              <Link href="/privacidad" className="footer-link">
                Privacidad
              </Link>
              <Link href="/terminos" className="footer-link">
                Términos
              </Link>
              <a href={sanitizeHref(s.instagram, site.instagram)} className="footer-link" target="_blank" rel="noopener noreferrer">
                Instagram
              </a>
              <a href={sanitizeHref(s.facebook, site.facebook)} className="footer-link" target="_blank" rel="noopener noreferrer">
                Facebook
              </a>
            </p>
          </div>
        </div>
      </footer>
    </>
  );
}

function WhatsAppIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M20.5 3.5A11 11 0 0 0 2.4 17.1L1.5 22l5-1.3A11 11 0 0 0 12 23a11 11 0 0 0 8.5-19.5ZM12 21a9 9 0 0 1-4.6-1.3l-.3-.2-3 .8.8-2.9-.2-.3A9 9 0 1 1 12 21Zm5-6.6c-.3-.1-1.6-.8-1.8-.9s-.4-.1-.6.1-.7.9-.8 1-.3.2-.6.1a7.4 7.4 0 0 1-2.2-1.4 8.2 8.2 0 0 1-1.5-1.9c-.2-.3 0-.4.1-.6l.4-.5c.1-.2.1-.3 0-.5l-.8-1.9c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.4s-1 1-1 2.4 1 2.8 1.2 3c.1.2 2 3.1 4.9 4.3 1.8.8 2.3.7 3.1.6.5-.1 1.6-.7 1.8-1.3.2-.6.2-1.2.1-1.3s-.3-.2-.6-.3Z" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect x="3.2" y="3.2" width="17.6" height="17.6" rx="5" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="17.2" cy="6.8" r="1.1" fill="currentColor" />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M14 8.5V6.8c0-.9.6-1.3 1.4-1.3H17V3h-2.4C12.1 3 11 4.4 11 6.6V8.5H9v3h2V21h3v-9.5h2.4l.4-3H14Z" />
    </svg>
  );
}
