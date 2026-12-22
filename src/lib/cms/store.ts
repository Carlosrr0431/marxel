import { unstable_cache } from "next/cache";
import { createServiceClient } from "@/lib/supabase/server";
import { DEFAULT_CMS_CONTENT, cloneCmsContent } from "@/lib/cms/defaults";
import {
  BUILTIN_HOME_SECTIONS,
  computeChangedSections,
  createCmsId,
  isCmsIconName,
  sanitizeHexColor,
  sanitizeHref,
  sanitizeImageUrl,
  type CmsCompanyItem,
  type CmsCustomItem,
  type CmsCustomSection,
  type CmsFaqItem,
  type CmsHomeSectionRef,
  type CmsLinkItem,
  type CmsPillarItem,
  type CmsRevisionSummary,
  type CmsSeguroItem,
  type CmsWorkspacePayload,
  type LandingCmsContent,
} from "@/lib/cms/schema";

export const CMS_CACHE_TAG = "landing-cms";
export const CMS_ROW_ID = "default";
export const CMS_MEDIA_BUCKET = "cms-media";

function hasSupabaseEnv(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  );
}

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

function asString(value: unknown, fallback: string): string {
  return typeof value === "string" ? value : fallback;
}

function asBool(value: unknown, fallback: boolean): boolean {
  return typeof value === "boolean" ? value : fallback;
}

function asStringArray(value: unknown, fallback: string[]): string[] {
  if (!Array.isArray(value)) return [...fallback];
  return value.map((item) => String(item ?? "").trim()).filter(Boolean);
}

function normalizeFaqList(value: unknown, fallback: CmsFaqItem[]): CmsFaqItem[] {
  if (!Array.isArray(value)) return fallback.map((x) => ({ ...x }));
  return value
    .map((raw, i) => {
      const r = asRecord(raw);
      return {
        id: asString(r.id, `faq-${i + 1}`) || createCmsId("faq"),
        q: asString(r.q, ""),
        a: asString(r.a, ""),
      };
    })
    .filter((item) => item.q.trim() || item.a.trim());
}

function normalizeLinkList(value: unknown, fallback: CmsLinkItem[]): CmsLinkItem[] {
  if (!Array.isArray(value)) return fallback.map((x) => ({ ...x }));
  return value
    .map((raw, i) => {
      const r = asRecord(raw);
      return {
        id: asString(r.id, `link-${i + 1}`) || createCmsId("link"),
        label: asString(r.label, ""),
        href: sanitizeHref(r.href, "/"),
        enabled: asBool(r.enabled, true),
      };
    })
    .filter((item) => item.label.trim());
}

function normalizeCustomItems(value: unknown): CmsCustomItem[] {
  if (!Array.isArray(value)) return [];
  return value.map((raw, i) => {
    const r = asRecord(raw);
    return {
      id: asString(r.id, `ci-${i + 1}`) || createCmsId("ci"),
      title: asString(r.title, ""),
      value: asString(r.value, ""),
      text: asString(r.text, ""),
      author: asString(r.author, ""),
      role: asString(r.role, ""),
      icon: isCmsIconName(r.icon) ? r.icon : "star",
    };
  });
}

function normalizeCustomSections(value: unknown): CmsCustomSection[] {
  if (!Array.isArray(value)) return [];
  const validTypes = new Set(["banner", "stats", "testimonials", "split", "features"]);
  const validSurfaces = new Set(["cloud", "mist", "navy", "atmosphere"]);
  return value.map((raw, i) => {
    const r = asRecord(raw);
    const type = asString(r.type, "banner");
    const surface = asString(r.surface, "mist");
    return {
      id: asString(r.id, `custom-${i + 1}`) || createCmsId("custom"),
      label: asString(r.label, `Bloque ${i + 1}`),
      type: (validTypes.has(type) ? type : "banner") as CmsCustomSection["type"],
      enabled: asBool(r.enabled, true),
      eyebrow: asString(r.eyebrow, ""),
      title: asString(r.title, ""),
      description: asString(r.description, ""),
      surface: (validSurfaces.has(surface) ? surface : "mist") as CmsCustomSection["surface"],
      ctaLabel: asString(r.ctaLabel, ""),
      ctaHref: sanitizeHref(r.ctaHref, "/contacto"),
      imageUrl: sanitizeImageUrl(r.imageUrl, ""),
      imageAlt: asString(r.imageAlt, ""),
      imagePosition: r.imagePosition === "left" ? "left" : "right",
      items: normalizeCustomItems(r.items),
    };
  });
}

function normalizeHomeSections(
  value: unknown,
  customSections: CmsCustomSection[]
): CmsHomeSectionRef[] {
  const builtinKeys = new Set<string>(BUILTIN_HOME_SECTIONS.map((s) => s.key));
  const customKeys = new Set<string>(customSections.map((s) => `custom:${s.id}`));
  const seen = new Set<string>();
  const result: CmsHomeSectionRef[] = [];

  if (Array.isArray(value)) {
    for (const raw of value) {
      const r = asRecord(raw);
      const key = asString(r.key, "");
      if (!key || seen.has(key)) continue;
      if (!builtinKeys.has(key) && !customKeys.has(key)) continue;
      seen.add(key);
      result.push({ key, enabled: asBool(r.enabled, true) });
    }
  }

  // Asegurar que no falte ninguna sección built-in
  for (const s of BUILTIN_HOME_SECTIONS) {
    if (!seen.has(s.key)) {
      result.push({ key: s.key, enabled: true });
      seen.add(s.key);
    }
  }
  // Asegurar que cualquier customSection nueva aparezca en el orden
  for (const cs of customSections) {
    const key = `custom:${cs.id}`;
    if (!seen.has(key)) {
      result.push({ key, enabled: cs.enabled });
      seen.add(key);
    }
  }

  return result;
}

/**
 * Normaliza y combina un JSON parcial/guardado con DEFAULT_CMS_CONTENT.
 * Evita pantallas rotas al agregar nuevos campos o recibir payloads incompletos.
 */
export function normalizeCmsContent(input: unknown): LandingCmsContent {
  const d = cloneCmsContent(DEFAULT_CMS_CONTENT);
  if (!input || typeof input !== "object") return d;
  const root = asRecord(input);

  const siteIn = asRecord(root.site);
  const annIn = asRecord(siteIn.announcementBar);
  const themeIn = asRecord(root.theme);
  const seoIn = asRecord(root.seo);
  const headerIn = asRecord(root.header);
  const heroIn = asRecord(root.hero);
  const compIn = asRecord(root.companias);
  const prodIn = asRecord(root.productor);
  const pilIn = asRecord(root.pillars);
  const segIn = asRecord(root.seguros);
  const ctaIn = asRecord(root.ctaBand);
  const faqIn = asRecord(root.faqs);
  const footIn = asRecord(root.footer);
  const pagesIn = asRecord(root.pages);

  const customSections = normalizeCustomSections(root.customSections);
  const homeSections = normalizeHomeSections(root.homeSections, customSections);

  const annTone = asString(annIn.tone, d.site.announcementBar.tone);
  const safeAnnTone = annTone === "teal" || annTone === "gold" ? annTone : "navy";

  const compItems: CmsCompanyItem[] = Array.isArray(compIn.items)
    ? compIn.items.map((raw, i) => {
        const r = asRecord(raw);
        return {
          slug: asString(r.slug, `comp-${i + 1}`).toLowerCase().replace(/[^a-z0-9-_]/g, "") || createCmsId("comp"),
          name: asString(r.name, ""),
          logo: sanitizeImageUrl(r.logo, ""),
          enabled: asBool(r.enabled, true),
          showInMarquee: asBool(r.showInMarquee, true),
          href: sanitizeHref(r.href, "/contacto"),
          hrefLabel: asString(r.hrefLabel, "Consultar"),
          description: asString(r.description, ""),
          searches: asStringArray(r.searches, []),
        };
      })
    : d.companias.items;

  const pillarItems: CmsPillarItem[] = Array.isArray(pilIn.items)
    ? pilIn.items.map((raw, i) => {
        const r = asRecord(raw);
        const tone = asString(r.tone, "navy");
        return {
          id: asString(r.id, `pillar-${i + 1}`) || createCmsId("pillar"),
          href: sanitizeHref(r.href, "/seguros"),
          icon: isCmsIconName(r.icon) ? r.icon : "shield",
          title: asString(r.title, ""),
          text: asString(r.text, ""),
          cta: asString(r.cta, "Ver más"),
          tone: tone === "teal" || tone === "sky" ? tone : "navy",
          enabled: asBool(r.enabled, true),
        };
      })
    : d.pillars.items;

  const seguroItems: CmsSeguroItem[] = Array.isArray(segIn.items)
    ? segIn.items.map((raw, i) => {
        const r = asRecord(raw);
        return {
          slug: asString(r.slug, `seguro-${i + 1}`).toLowerCase().replace(/[^a-z0-9-_]/g, "") || createCmsId("seg"),
          title: asString(r.title, ""),
          short: asString(r.short, ""),
          description: asString(r.description, ""),
          highlights: asStringArray(r.highlights, []),
          href: sanitizeHref(r.href, "/seguros"),
          icon: isCmsIconName(r.icon) ? r.icon : "shield",
          enabled: asBool(r.enabled, true),
        };
      })
    : d.seguros.items;

  const qsIn = asRecord(pagesIn.quienesSomos);
  const ctIn = asRecord(pagesIn.contacto);
  const saIn = asRecord(pagesIn.salud);
  const viIn = asRecord(pagesIn.viajero);
  const spIn = asRecord(pagesIn.segurosPage);
  const prIn = asRecord(pagesIn.productos);
  const lgIn = asRecord(pagesIn.legal);

  const normalizeProductLanding = (key: "auto" | "moto" | "hogar") => {
    const def = d.pages.productos[key];
    const p = asRecord(prIn[key]);
    return {
      eyebrow: asString(p.eyebrow, def.eyebrow),
      h1: asString(p.h1, def.h1),
      lede: asString(p.lede, def.lede),
      introTitle: asString(p.introTitle, def.introTitle),
      intro: asString(p.intro, def.intro),
      points: Array.isArray(p.points)
        ? p.points.map((raw, i) => {
            const r = asRecord(raw);
            return {
              id: asString(r.id, `prod-${key}-p-${i + 1}`),
              title: asString(r.title, ""),
              text: asString(r.text, ""),
            };
          })
        : def.points,
      faqs: normalizeFaqList(p.faqs, def.faqs),
    };
  };

  return {
    site: {
      name: asString(siteIn.name, d.site.name),
      lockup: asString(siteIn.lockup, d.site.lockup),
      tagline: asString(siteIn.tagline, d.site.tagline),
      description: asString(siteIn.description, d.site.description),
      phone: asString(siteIn.phone, d.site.phone),
      phoneLocal: asString(siteIn.phoneLocal, d.site.phoneLocal),
      email: asString(siteIn.email, d.site.email),
      whatsapp: asString(siteIn.whatsapp, d.site.whatsapp).replace(/\D/g, "") || d.site.whatsapp,
      location: asString(siteIn.location, d.site.location),
      mapsUrl: sanitizeHref(siteIn.mapsUrl, d.site.mapsUrl),
      instagram: sanitizeHref(siteIn.instagram, d.site.instagram),
      facebook: sanitizeHref(siteIn.facebook, d.site.facebook),
      logoDarkUrl: sanitizeImageUrl(siteIn.logoDarkUrl, d.site.logoDarkUrl) || d.site.logoDarkUrl,
      logoLightUrl: sanitizeImageUrl(siteIn.logoLightUrl, d.site.logoLightUrl) || d.site.logoLightUrl,
      whatsappMessage: asString(siteIn.whatsappMessage, d.site.whatsappMessage),
      whatsappFabLabel: asString(siteIn.whatsappFabLabel, d.site.whatsappFabLabel),
      announcementBar: {
        enabled: asBool(annIn.enabled, d.site.announcementBar.enabled),
        text: asString(annIn.text, d.site.announcementBar.text),
        ctaLabel: asString(annIn.ctaLabel, d.site.announcementBar.ctaLabel),
        ctaHref: sanitizeHref(annIn.ctaHref, d.site.announcementBar.ctaHref),
        tone: safeAnnTone,
      },
    },
    theme: {
      navy: sanitizeHexColor(themeIn.navy, d.theme.navy),
      navyDeep: sanitizeHexColor(themeIn.navyDeep, d.theme.navyDeep),
      blue: sanitizeHexColor(themeIn.blue, d.theme.blue),
      cta: sanitizeHexColor(themeIn.cta, d.theme.cta),
      ctaHover: sanitizeHexColor(themeIn.ctaHover, d.theme.ctaHover),
      sky: sanitizeHexColor(themeIn.sky, d.theme.sky),
      teal: sanitizeHexColor(themeIn.teal, d.theme.teal),
      mist: sanitizeHexColor(themeIn.mist, d.theme.mist),
      cloud: sanitizeHexColor(themeIn.cloud, d.theme.cloud),
      gold: sanitizeHexColor(themeIn.gold, d.theme.gold),
    },
    seo: {
      homeTitle: asString(seoIn.homeTitle, d.seo.homeTitle),
      homeDescription: asString(seoIn.homeDescription, d.seo.homeDescription),
      homeKeywords: asStringArray(seoIn.homeKeywords, d.seo.homeKeywords),
      shareTitle: asString(seoIn.shareTitle, d.seo.shareTitle),
      shareDescription: asString(seoIn.shareDescription, d.seo.shareDescription),
      themeColor: sanitizeHexColor(seoIn.themeColor, d.seo.themeColor),
      ogImageUrl: sanitizeImageUrl(seoIn.ogImageUrl, d.seo.ogImageUrl) || d.seo.ogImageUrl,
    },
    header: {
      segurosLabel: asString(headerIn.segurosLabel, d.header.segurosLabel),
      segurosAllLabel: asString(headerIn.segurosAllLabel, d.header.segurosAllLabel),
      companiasLabel: asString(headerIn.companiasLabel, d.header.companiasLabel),
      ctaLabel: asString(headerIn.ctaLabel, d.header.ctaLabel),
      ctaHref: sanitizeHref(headerIn.ctaHref, d.header.ctaHref),
      links: normalizeLinkList(headerIn.links, d.header.links),
    },
    hero: {
      kicker: asString(heroIn.kicker, d.hero.kicker),
      title: asString(heroIn.title, d.hero.title),
      subtitle: asString(heroIn.subtitle, d.hero.subtitle),
      ctaLabel: asString(heroIn.ctaLabel, d.hero.ctaLabel),
      ctaLoadingLabel: asString(heroIn.ctaLoadingLabel, d.hero.ctaLoadingLabel),
      backgroundImageUrl: sanitizeImageUrl(heroIn.backgroundImageUrl, ""),
      badges: asStringArray(heroIn.badges, d.hero.badges),
    },
    companias: {
      sectionLabel: asString(compIn.sectionLabel, d.companias.sectionLabel),
      pageEyebrow: asString(compIn.pageEyebrow, d.companias.pageEyebrow),
      pageTitle: asString(compIn.pageTitle, d.companias.pageTitle),
      pageDescription: asString(compIn.pageDescription, d.companias.pageDescription),
      items: compItems,
    },
    productor: {
      enabled: asBool(prodIn.enabled, d.productor.enabled),
      eyebrow: asString(prodIn.eyebrow, d.productor.eyebrow),
      title: asString(prodIn.title, d.productor.title),
      roleLine: asString(prodIn.roleLine, d.productor.roleLine),
      nombre: asString(prodIn.nombre, d.productor.nombre),
      rol: asString(prodIn.rol, d.productor.rol),
      matricula: asString(prodIn.matricula, d.productor.matricula),
      foto: sanitizeImageUrl(prodIn.foto, d.productor.foto) || d.productor.foto,
      bio: asString(prodIn.bio, d.productor.bio),
      ctaLabel: asString(prodIn.ctaLabel, d.productor.ctaLabel),
      ctaHref: sanitizeHref(prodIn.ctaHref, d.productor.ctaHref),
    },
    pillars: {
      enabled: asBool(pilIn.enabled, d.pillars.enabled),
      eyebrow: asString(pilIn.eyebrow, d.pillars.eyebrow),
      title: asString(pilIn.title, d.pillars.title),
      description: asString(pilIn.description, d.pillars.description),
      items: pillarItems,
    },
    seguros: {
      enabled: asBool(segIn.enabled, d.seguros.enabled),
      eyebrow: asString(segIn.eyebrow, d.seguros.eyebrow),
      title: asString(segIn.title, d.seguros.title),
      description: asString(segIn.description, d.seguros.description),
      ctaLabel: asString(segIn.ctaLabel, d.seguros.ctaLabel),
      ctaHref: sanitizeHref(segIn.ctaHref, d.seguros.ctaHref),
      items: seguroItems,
    },
    ctaBand: {
      enabled: asBool(ctaIn.enabled, d.ctaBand.enabled),
      eyebrow: asString(ctaIn.eyebrow, d.ctaBand.eyebrow),
      title: asString(ctaIn.title, d.ctaBand.title),
      description: asString(ctaIn.description, d.ctaBand.description),
      emailPrefix: asString(ctaIn.emailPrefix, d.ctaBand.emailPrefix),
      bullets: asStringArray(ctaIn.bullets, d.ctaBand.bullets),
      cardTitle: asString(ctaIn.cardTitle, d.ctaBand.cardTitle),
      cardDescription: asString(ctaIn.cardDescription, d.ctaBand.cardDescription),
      cardCtaLabel: asString(ctaIn.cardCtaLabel, d.ctaBand.cardCtaLabel),
      cardCtaHref: sanitizeHref(ctaIn.cardCtaHref, d.ctaBand.cardCtaHref),
    },
    faqs: {
      homeEnabled: asBool(faqIn.homeEnabled, d.faqs.homeEnabled),
      homeEyebrow: asString(faqIn.homeEyebrow, d.faqs.homeEyebrow),
      homeTitle: asString(faqIn.homeTitle, d.faqs.homeTitle),
      homeDescription: asString(faqIn.homeDescription, d.faqs.homeDescription),
      home: normalizeFaqList(faqIn.home, d.faqs.home),
      seguros: normalizeFaqList(faqIn.seguros, d.faqs.seguros),
      viajero: normalizeFaqList(faqIn.viajero, d.faqs.viajero),
      contacto: normalizeFaqList(faqIn.contacto, d.faqs.contacto),
      salud: Array.isArray(faqIn.salud)
        ? faqIn.salud.map((raw, gi) => {
            const g = asRecord(raw);
            return {
              id: asString(g.id, `faq-salud-g-${gi + 1}`),
              titulo: asString(g.titulo, "General"),
              items: normalizeFaqList(g.items, []),
            };
          })
        : d.faqs.salud,
    },
    footer: {
      bajaEnabled: asBool(footIn.bajaEnabled, d.footer.bajaEnabled),
      bajaTitle: asString(footIn.bajaTitle, d.footer.bajaTitle),
      bajaDescription: asString(footIn.bajaDescription, d.footer.bajaDescription),
      bajaCtaLabel: asString(footIn.bajaCtaLabel, d.footer.bajaCtaLabel),
      bajaCtaHref: sanitizeHref(footIn.bajaCtaHref, d.footer.bajaCtaHref),
      brandHeading: asString(footIn.brandHeading, d.footer.brandHeading),
      whatsappCtaLabel: asString(footIn.whatsappCtaLabel, d.footer.whatsappCtaLabel),
      interestHeading: asString(footIn.interestHeading, d.footer.interestHeading),
      seoHeading: asString(footIn.seoHeading, d.footer.seoHeading),
      autogestionHeading: asString(footIn.autogestionHeading, d.footer.autogestionHeading),
      asistenciaLabel: asString(footIn.asistenciaLabel, d.footer.asistenciaLabel),
      asistenciaPhone: asString(footIn.asistenciaPhone, d.footer.asistenciaPhone),
      autogestionCtaLabel: asString(footIn.autogestionCtaLabel, d.footer.autogestionCtaLabel),
      autogestionUrl: sanitizeHref(footIn.autogestionUrl, d.footer.autogestionUrl),
      legalText: asString(footIn.legalText, d.footer.legalText),
      ssnLabel: asString(footIn.ssnLabel, d.footer.ssnLabel),
      ssnUrl: sanitizeHref(footIn.ssnUrl, d.footer.ssnUrl),
      copyrightName: asString(footIn.copyrightName, d.footer.copyrightName),
      interestLinks: normalizeLinkList(footIn.interestLinks, d.footer.interestLinks),
      seoLinks: normalizeLinkList(footIn.seoLinks, d.footer.seoLinks),
      cookieKicker: asString(footIn.cookieKicker, d.footer.cookieKicker),
      cookieTitle: asString(footIn.cookieTitle, d.footer.cookieTitle),
      cookieText: asString(footIn.cookieText, d.footer.cookieText),
      cookieAcceptLabel: asString(footIn.cookieAcceptLabel, d.footer.cookieAcceptLabel),
      cookieLaterLabel: asString(footIn.cookieLaterLabel, d.footer.cookieLaterLabel),
    },
    customSections,
    homeSections,
    pages: {
      quienesSomos: {
        eyebrow: asString(qsIn.eyebrow, d.pages.quienesSomos.eyebrow),
        zonaLabel: asString(qsIn.zonaLabel, d.pages.quienesSomos.zonaLabel),
        zonaValue: asString(qsIn.zonaValue, d.pages.quienesSomos.zonaValue),
        ctaPrimaryLabel: asString(qsIn.ctaPrimaryLabel, d.pages.quienesSomos.ctaPrimaryLabel),
        ctaWhatsappLabel: asString(qsIn.ctaWhatsappLabel, d.pages.quienesSomos.ctaWhatsappLabel),
        ctaQuoteLabel: asString(qsIn.ctaQuoteLabel, d.pages.quienesSomos.ctaQuoteLabel),
        companiesEyebrow: asString(qsIn.companiesEyebrow, d.pages.quienesSomos.companiesEyebrow),
        companiesTitle: asString(qsIn.companiesTitle, d.pages.quienesSomos.companiesTitle),
        companiesDescription: asString(qsIn.companiesDescription, d.pages.quienesSomos.companiesDescription),
      },
      contacto: {
        eyebrow: asString(ctIn.eyebrow, d.pages.contacto.eyebrow),
        title: asString(ctIn.title, d.pages.contacto.title),
        description: asString(ctIn.description, d.pages.contacto.description),
        formKicker: asString(ctIn.formKicker, d.pages.contacto.formKicker),
        formTitle: asString(ctIn.formTitle, d.pages.contacto.formTitle),
        formDescription: asString(ctIn.formDescription, d.pages.contacto.formDescription),
        formButton: asString(ctIn.formButton, d.pages.contacto.formButton),
        ctaLabel: asString(ctIn.ctaLabel, d.pages.contacto.ctaLabel),
        ctaHref: sanitizeHref(ctIn.ctaHref, d.pages.contacto.ctaHref),
      },
      salud: {
        heroEyebrow: asString(saIn.heroEyebrow, d.pages.salud.heroEyebrow),
        heroTitle: asString(saIn.heroTitle, d.pages.salud.heroTitle),
        heroDescription: asString(saIn.heroDescription, d.pages.salud.heroDescription),
        heroCtaLabel: asString(saIn.heroCtaLabel, d.pages.salud.heroCtaLabel),
        heroCtaHref: sanitizeHref(saIn.heroCtaHref, d.pages.salud.heroCtaHref),
        comparadorEyebrow: asString(saIn.comparadorEyebrow, d.pages.salud.comparadorEyebrow),
        comparadorTitle: asString(saIn.comparadorTitle, d.pages.salud.comparadorTitle),
        comparadorDescription: asString(saIn.comparadorDescription, d.pages.salud.comparadorDescription),
        planesEyebrow: asString(saIn.planesEyebrow, d.pages.salud.planesEyebrow),
        planesTitle: asString(saIn.planesTitle, d.pages.salud.planesTitle),
        planesDescription: asString(saIn.planesDescription, d.pages.salud.planesDescription),
        planes: Array.isArray(saIn.planes)
          ? saIn.planes.map((raw, i) => {
              const p = asRecord(raw);
              return {
                id: asString(p.id, `salud-plan-${i + 1}`),
                linea: asString(p.linea, ""),
                planes: asString(p.planes, ""),
                ideal: asString(p.ideal, ""),
                puntos: asStringArray(p.puntos, []),
              };
            })
          : d.pages.salud.planes,
        obraSocialEyebrow: asString(saIn.obraSocialEyebrow, d.pages.salud.obraSocialEyebrow),
        obraSocialTitle: asString(saIn.obraSocialTitle, d.pages.salud.obraSocialTitle),
        obraSocialDescription: asString(saIn.obraSocialDescription, d.pages.salud.obraSocialDescription),
        modalidades: Array.isArray(saIn.modalidades)
          ? saIn.modalidades.map((raw, i) => {
              const m = asRecord(raw);
              return {
                id: asString(m.id, `salud-mod-${i + 1}`),
                title: asString(m.title, ""),
                text: asString(m.text, ""),
              };
            })
          : d.pages.salud.modalidades,
        faqEyebrow: asString(saIn.faqEyebrow, d.pages.salud.faqEyebrow),
        faqTitle: asString(saIn.faqTitle, d.pages.salud.faqTitle),
        faqDescription: asString(saIn.faqDescription, d.pages.salud.faqDescription),
      },
      viajero: {
        heroEyebrow: asString(viIn.heroEyebrow, d.pages.viajero.heroEyebrow),
        heroTitle: asString(viIn.heroTitle, d.pages.viajero.heroTitle),
        heroDescription: asString(viIn.heroDescription, d.pages.viajero.heroDescription),
        heroCtaLabel: asString(viIn.heroCtaLabel, d.pages.viajero.heroCtaLabel),
        heroCtaHref: sanitizeHref(viIn.heroCtaHref, d.pages.viajero.heroCtaHref),
        whyEyebrow: asString(viIn.whyEyebrow, d.pages.viajero.whyEyebrow),
        whyTitle: asString(viIn.whyTitle, d.pages.viajero.whyTitle),
        whyDescription: asString(viIn.whyDescription, d.pages.viajero.whyDescription),
        whyBullets: asStringArray(viIn.whyBullets, d.pages.viajero.whyBullets),
        panelTitle: asString(viIn.panelTitle, d.pages.viajero.panelTitle),
        panelText: asString(viIn.panelText, d.pages.viajero.panelText),
        partnersEyebrow: asString(viIn.partnersEyebrow, d.pages.viajero.partnersEyebrow),
        partnersTitle: asString(viIn.partnersTitle, d.pages.viajero.partnersTitle),
        partnersDescription: asString(viIn.partnersDescription, d.pages.viajero.partnersDescription),
        partners: Array.isArray(viIn.partners)
          ? viIn.partners.map((raw, i) => {
              const p = asRecord(raw);
              return {
                id: asString(p.id, `partner-${i + 1}`),
                name: asString(p.name, ""),
                tag: asString(p.tag, ""),
                text: asString(p.text, ""),
              };
            })
          : d.pages.viajero.partners,
        ctaTitle: asString(viIn.ctaTitle, d.pages.viajero.ctaTitle),
        ctaText: asString(viIn.ctaText, d.pages.viajero.ctaText),
        ctaLabel: asString(viIn.ctaLabel, d.pages.viajero.ctaLabel),
        ctaHref: sanitizeHref(viIn.ctaHref, d.pages.viajero.ctaHref),
        faqEyebrow: asString(viIn.faqEyebrow, d.pages.viajero.faqEyebrow),
        faqTitle: asString(viIn.faqTitle, d.pages.viajero.faqTitle),
      },
      segurosPage: {
        heroEyebrow: asString(spIn.heroEyebrow, d.pages.segurosPage.heroEyebrow),
        heroTitle: asString(spIn.heroTitle, d.pages.segurosPage.heroTitle),
        heroDescription: asString(spIn.heroDescription, d.pages.segurosPage.heroDescription),
        heroCtaLabel: asString(spIn.heroCtaLabel, d.pages.segurosPage.heroCtaLabel),
        heroCtaHref: sanitizeHref(spIn.heroCtaHref, d.pages.segurosPage.heroCtaHref),
        extraEyebrow: asString(spIn.extraEyebrow, d.pages.segurosPage.extraEyebrow),
        extraTitle: asString(spIn.extraTitle, d.pages.segurosPage.extraTitle),
        extraDescription: asString(spIn.extraDescription, d.pages.segurosPage.extraDescription),
        faqTitle: asString(spIn.faqTitle, d.pages.segurosPage.faqTitle),
      },
      productos: {
        auto: normalizeProductLanding("auto"),
        moto: normalizeProductLanding("moto"),
        hogar: normalizeProductLanding("hogar"),
      },
      legal: {
        privacidadTitle: asString(lgIn.privacidadTitle, d.pages.legal.privacidadTitle),
        privacidadDescription: asString(lgIn.privacidadDescription, d.pages.legal.privacidadDescription),
        privacidadIntro: asString(lgIn.privacidadIntro, d.pages.legal.privacidadIntro),
        privacidadVigente: asString(lgIn.privacidadVigente, d.pages.legal.privacidadVigente),
        terminosTitle: asString(lgIn.terminosTitle, d.pages.legal.terminosTitle),
        terminosDescription: asString(lgIn.terminosDescription, d.pages.legal.terminosDescription),
        terminosIntro: asString(lgIn.terminosIntro, d.pages.legal.terminosIntro),
        terminosVigente: asString(lgIn.terminosVigente, d.pages.legal.terminosVigente),
        pasLegalNote: asString(lgIn.pasLegalNote, d.pages.legal.pasLegalNote),
        ssnUrl: sanitizeHref(lgIn.ssnUrl, d.pages.legal.ssnUrl),
        ssnLabel: asString(lgIn.ssnLabel, d.pages.legal.ssnLabel),
      },
    },
  };
}

function isMissingTableError(message: string): boolean {
  return /relation .*landing_cms|does not exist|schema cache|could not find the table/i.test(
    message
  );
}

const fetchPublishedCmsCached = unstable_cache(
  async (): Promise<LandingCmsContent> => {
    if (!hasSupabaseEnv()) return cloneCmsContent(DEFAULT_CMS_CONTENT);
    try {
      const supabase = createServiceClient();
      const { data, error } = await supabase
        .from("landing_cms")
        .select("published_content")
        .eq("id", CMS_ROW_ID)
        .maybeSingle();

      if (error || !data || !data.published_content) {
        return cloneCmsContent(DEFAULT_CMS_CONTENT);
      }
      const raw = data.published_content;
      if (typeof raw === "object" && Object.keys(raw as object).length === 0) {
        return cloneCmsContent(DEFAULT_CMS_CONTENT);
      }
      return normalizeCmsContent(raw);
    } catch {
      return cloneCmsContent(DEFAULT_CMS_CONTENT);
    }
  },
  ["marxen-landing-cms-published"],
  {
    tags: [CMS_CACHE_TAG],
    revalidate: 60,
  }
);

/** Obtiene el contenido publicado de la landing (cacheado, con fallback seguro a defaults). */
export async function getPublishedCms(): Promise<LandingCmsContent> {
  return fetchPublishedCmsCached();
}

/** Obtiene el borrador actual sin caché (solo para /crm/cms y /crm/cms/preview). */
export async function getDraftCms(): Promise<LandingCmsContent> {
  if (!hasSupabaseEnv()) return cloneCmsContent(DEFAULT_CMS_CONTENT);
  try {
    const supabase = createServiceClient();
    const { data, error } = await supabase
      .from("landing_cms")
      .select("draft_content, published_content")
      .eq("id", CMS_ROW_ID)
      .maybeSingle();

    if (error || !data) return cloneCmsContent(DEFAULT_CMS_CONTENT);
    const source =
      data.draft_content && Object.keys(asRecord(data.draft_content)).length > 0
        ? data.draft_content
        : data.published_content;
    if (!source || Object.keys(asRecord(source)).length === 0) {
      return cloneCmsContent(DEFAULT_CMS_CONTENT);
    }
    return normalizeCmsContent(source);
  } catch {
    return cloneCmsContent(DEFAULT_CMS_CONTENT);
  }
}

/** Carga el estado completo del estudio CMS para el panel de administración. */
export async function getCmsWorkspace(): Promise<CmsWorkspacePayload> {
  const defaults = cloneCmsContent(DEFAULT_CMS_CONTENT);

  if (!hasSupabaseEnv()) {
    return {
      draft: defaults,
      published: cloneCmsContent(DEFAULT_CMS_CONTENT),
      version: 1,
      publishedAt: null,
      publishedBy: null,
      draftUpdatedAt: null,
      changedSections: [],
      hasUnpublishedChanges: false,
      tableReady: false,
      storageReady: false,
      warning: "Faltan las variables de Supabase (NEXT_PUBLIC_SUPABASE_URL / KEY).",
      revisions: [],
    };
  }

  try {
    const supabase = createServiceClient();
    const [{ data: row, error: rowErr }, { data: revs, error: revErr }, bucketRes] =
      await Promise.all([
        supabase
          .from("landing_cms")
          .select("published_content,draft_content,published_at,published_by,draft_updated_at,version")
          .eq("id", CMS_ROW_ID)
          .maybeSingle(),
        supabase
          .from("landing_cms_revisions")
          .select("id,created_at,version,label,status,author,changed_sections")
          .eq("cms_id", CMS_ROW_ID)
          .order("created_at", { ascending: false })
          .limit(25),
        supabase.storage.from(CMS_MEDIA_BUCKET).list("uploads", { limit: 1 }),
      ]);

    if (rowErr) {
      const missing = isMissingTableError(rowErr.message);
      return {
        draft: defaults,
        published: cloneCmsContent(DEFAULT_CMS_CONTENT),
        version: 1,
        publishedAt: null,
        publishedBy: null,
        draftUpdatedAt: null,
        changedSections: [],
        hasUnpublishedChanges: false,
        tableReady: !missing,
        storageReady: !bucketRes.error,
        warning: missing
          ? "Ejecutá el script SQL supabase/landing_cms.sql en Supabase para activar el guardado en la nube."
          : `Error al leer el CMS: ${rowErr.message}`,
        revisions: [],
      };
    }

    const published =
      row?.published_content && Object.keys(asRecord(row.published_content)).length > 0
        ? normalizeCmsContent(row.published_content)
        : cloneCmsContent(DEFAULT_CMS_CONTENT);

    const draft =
      row?.draft_content && Object.keys(asRecord(row.draft_content)).length > 0
        ? normalizeCmsContent(row.draft_content)
        : cloneCmsContent(published);

    const changedSections = computeChangedSections(draft, published);

    const revisions: CmsRevisionSummary[] = revErr
      ? []
      : (revs || []).map((r) => ({
          id: String(r.id),
          created_at: String(r.created_at),
          version: Number(r.version) || 1,
          label: String(r.label || "Publicación"),
          status: (r.status === "draft" || r.status === "restored" ? r.status : "published") as CmsRevisionSummary["status"],
          author: r.author ? String(r.author) : null,
          changed_sections: Array.isArray(r.changed_sections) ? r.changed_sections.map(String) : [],
        }));

    return {
      draft,
      published,
      version: Number(row?.version) || 1,
      publishedAt: row?.published_at ? String(row.published_at) : null,
      publishedBy: row?.published_by ? String(row.published_by) : null,
      draftUpdatedAt: row?.draft_updated_at ? String(row.draft_updated_at) : null,
      changedSections,
      hasUnpublishedChanges: changedSections.length > 0,
      tableReady: true,
      storageReady: !bucketRes.error,
      revisions,
    };
  } catch (err) {
    return {
      draft: defaults,
      published: cloneCmsContent(DEFAULT_CMS_CONTENT),
      version: 1,
      publishedAt: null,
      publishedBy: null,
      draftUpdatedAt: null,
      changedSections: [],
      hasUnpublishedChanges: false,
      tableReady: false,
      storageReady: false,
      warning: err instanceof Error ? err.message : "Error inesperado al cargar el CMS.",
      revisions: [],
    };
  }
}
