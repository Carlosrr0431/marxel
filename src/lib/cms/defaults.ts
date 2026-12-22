import {
  companias,
  faqContacto,
  faqHome,
  faqSalud,
  faqSeguros,
  faqViajero,
  modalidadesIngreso,
  navLinks,
  planesSalud,
  productor,
  seguros,
  seoLinks,
  site,
} from "@/lib/content";
import { companyProfiles } from "@/lib/company-profiles";
import { productLandings } from "@/lib/product-landings";
import type { CmsCompanyItem, CmsIconName, LandingCmsContent } from "@/lib/cms/schema";

const SEGURO_ICONS: Record<string, CmsIconName> = {
  "autos-y-motos": "car",
  "accidentes-personales": "users",
  "integral-comercios": "briefcase",
  art: "factory",
  "mala-praxis": "medical",
  hogar: "home",
};

const companyProfileMap = new Map(companyProfiles.map((p) => [p.slug, p]));

const mergedCompanies: CmsCompanyItem[] = companias.map((c) => {
  const profile = companyProfileMap.get(c.slug);
  return {
    slug: c.slug,
    name: c.name,
    logo: c.logo,
    enabled: true,
    showInMarquee: true,
    href: profile?.href || "/contacto",
    hrefLabel: profile?.hrefLabel || "Consultar",
    description: profile?.text || "",
    searches: profile?.searches ? [...profile.searches] : [],
  };
});

// Sumar compañías que solo están en companyProfiles (ej. New Travel)
for (const profile of companyProfiles) {
  if (!mergedCompanies.some((c) => c.slug === profile.slug)) {
    mergedCompanies.push({
      slug: profile.slug,
      name: profile.name,
      logo: "",
      enabled: true,
      showInMarquee: false,
      href: profile.href || "/viajero",
      hrefLabel: profile.hrefLabel || "Ver más",
      description: profile.text,
      searches: [...profile.searches],
    });
  }
}

export const DEFAULT_CMS_CONTENT: LandingCmsContent = {
  site: {
    name: site.name,
    lockup: site.lockup,
    tagline: site.tagline,
    description: site.description,
    phone: site.phone,
    phoneLocal: site.phoneLocal,
    email: site.email,
    whatsapp: site.whatsapp,
    location: site.location,
    mapsUrl: site.mapsUrl,
    instagram: site.instagram,
    facebook: site.facebook,
    logoDarkUrl: "/brand/marxel-lockup.svg",
    logoLightUrl: "/brand/marxel-lockup-light.svg",
    whatsappMessage: "Hola MARXEN, quiero asesoramiento.",
    whatsappFabLabel: "WhatsApp",
    announcementBar: {
      enabled: false,
      text: "Cotizá tu seguro de auto online y compará San Cristóbal y SMG en 1 minuto.",
      ctaLabel: "Cotizar ahora",
      ctaHref: "/#cotizar-auto",
      tone: "navy",
    },
  },
  theme: {
    navy: "#352872",
    navyDeep: "#1a1038",
    blue: "#4a3091",
    cta: "#352872",
    ctaHover: "#2a1d5c",
    sky: "#5fc4e5",
    teal: "#3ab4d9",
    mist: "#f1eef8",
    cloud: "#f7f8fc",
    gold: "#c4a035",
  },
  seo: {
    homeTitle: "Empresa de seguros en Salta | MARXEN",
    homeDescription:
      "MARXEN es una empresa de seguros y productor asesor en Salta Capital. Cotizá seguro de auto, moto y hogar, prepaga y asistencia al viajero.",
    homeKeywords: [
      "seguro de auto Salta",
      "seguro de moto Salta",
      "prepaga Salta",
      "obra social Salta",
      "seguro de salud Salta",
      "asistencia al viajero Salta",
      "MARXEN Salta",
      "empresa de seguros Salta",
      "empresa de seguros",
      "productor de seguros Salta",
      "seguros en Salta",
      "agente de seguros Salta",
      "San Cristóbal Seguros",
      "Prevención Salud",
    ],
    shareTitle: "Tu protección, sin vueltas.",
    shareDescription:
      "MARXEN, empresa de seguros en Salta: auto, moto, hogar, prepaga y asistencia al viajero.",
    themeColor: "#352872",
    ogImageUrl: "/opengraph-image",
  },
  header: {
    segurosLabel: "Seguros",
    segurosAllLabel: "Ver todos los seguros",
    companiasLabel: "Compañías",
    ctaLabel: "Cotizar auto",
    ctaHref: "/#cotizar-auto",
    links: [
      { id: "hdr-salud", label: "Salud", href: "/salud", enabled: true },
      { id: "hdr-viajero", label: "Viajero", href: "/viajero", enabled: true },
      { id: "hdr-quienes", label: "Quiénes somos", href: "/quienes-somos", enabled: true },
      { id: "hdr-contacto", label: "Contacto", href: "/contacto", enabled: true },
    ],
  },
  hero: {
    kicker: "",
    title: "Cotizá tu auto en un minuto",
    subtitle: "La patente completa el auto y cotiza en las dos.",
    ctaLabel: "Cotizar en San Cristóbal y SMG",
    ctaLoadingLabel: "Cotizando…",
    backgroundImageUrl: "",
    badges: [],
  },
  companias: {
    sectionLabel: "Compañías con las que cotizamos",
    pageEyebrow: "Salta Capital",
    pageTitle: "Compañías con las que trabaja MARXEN",
    pageDescription:
      "Si buscás una de estas compañías en Salta, MARXEN es el productor asesor. La póliza o el plan lo emite la compañía.",
    items: mergedCompanies,
  },
  productor: {
    enabled: true,
    eyebrow: "Quiénes somos",
    title: `${productor.nombre}, productor de seguros en Salta`,
    roleLine: `${productor.rol} · Matrícula ${productor.matricula}`,
    nombre: productor.nombre,
    rol: productor.rol,
    matricula: productor.matricula,
    foto: productor.foto,
    bio: "Marcos asesora en Salta a personas, familias y comercios. Compara coberturas, explica las condiciones y acompaña el trámite con las compañías con las que trabaja.",
    ctaLabel: "Conocer al productor",
    ctaHref: "/quienes-somos",
  },
  pillars: {
    enabled: true,
    eyebrow: "Qué hacemos",
    title: "Todo lo que necesitás, en un solo lugar",
    description: "Tres áreas claras para cuidarte a vos, a tu familia y a tu patrimonio.",
    items: [
      {
        id: "pillar-seguros",
        href: "/seguro-de-auto",
        icon: "shield",
        title: "MARXEN Seguros",
        text: "Seguro de auto y de moto en Salta, más hogar, comercios, ART y accidentes personales. El cotizador del inicio compara San Cristóbal y SMG.",
        cta: "Cotizar auto",
        tone: "navy",
        enabled: true,
      },
      {
        id: "pillar-salud",
        href: "/salud",
        icon: "heart",
        title: "MARXEN Salud",
        text: "Prepaga y seguro de salud en Salta. Planes de Prevención Salud y derivación de aportes de obra social si sos monotributista o estás en relación de dependencia.",
        cta: "Explorar",
        tone: "teal",
        enabled: true,
      },
      {
        id: "pillar-viajero",
        href: "/viajero",
        icon: "plane",
        title: "Seguro de viaje",
        text: "Asistencia al viajero desde Salta: cobertura médica internacional, Schengen y equipaje. Se contrata antes de salir.",
        cta: "Ver coberturas",
        tone: "sky",
        enabled: true,
      },
    ],
  },
  seguros: {
    enabled: true,
    eyebrow: "Coberturas",
    title: "Protección para cada etapa",
    description: "Elegí la cobertura que encaja con tu vida o tu negocio.",
    ctaLabel: "Ver todas",
    ctaHref: "/seguros",
    items: seguros.map((s) => ({
      slug: s.slug,
      title: s.title,
      short: s.short,
      description: s.description,
      highlights: [...s.highlights],
      href: s.href,
      icon: SEGURO_ICONS[s.slug] || "shield",
      enabled: true,
    })),
  },
  ctaBand: {
    enabled: true,
    eyebrow: "Cotización",
    title: "Empezá hoy, sin compromiso",
    description: "Dejanos tus datos y te contactamos por WhatsApp con una propuesta clara.",
    emailPrefix: "También:",
    bullets: [
      "Respuesta en menos de 24 horas",
      "Sin costo ni compromiso",
      "Asesoramiento personalizado",
    ],
    cardTitle: "¿Necesitás otra cobertura?",
    cardDescription:
      "El cotizador de esta página es solo para autos. Para el resto, escribinos y te orientamos.",
    cardCtaLabel: "Contactar para más información",
    cardCtaHref: "/contacto",
  },
  faqs: {
    homeEnabled: true,
    homeEyebrow: "Preguntas frecuentes",
    homeTitle: "Seguros y prepagas en Salta, sin vueltas",
    homeDescription: "Lo que más preguntan antes de cotizar con MARXEN.",
    home: faqHome.map((item, i) => ({ id: `faq-home-${i + 1}`, q: item.q, a: item.a })),
    seguros: faqSeguros.map((item, i) => ({ id: `faq-seg-${i + 1}`, q: item.q, a: item.a })),
    viajero: faqViajero.map((item, i) => ({ id: `faq-viaj-${i + 1}`, q: item.q, a: item.a })),
    contacto: faqContacto.map((item, i) => ({ id: `faq-con-${i + 1}`, q: item.q, a: item.a })),
    salud: faqSalud.map((group, gi) => ({
      id: `faq-salud-g-${gi + 1}`,
      titulo: group.titulo,
      items: group.items.map((item, ii) => ({
        id: `faq-salud-${gi + 1}-${ii + 1}`,
        q: item.q,
        a: item.a,
      })),
    })),
  },
  footer: {
    bajaEnabled: true,
    bajaTitle: "¿Querés dar de baja tu póliza?",
    bajaDescription:
      "Podés cancelar tu cobertura cuando lo necesites. Te ayudamos con el trámite, sin vueltas.",
    bajaCtaLabel: "Más info aquí",
    bajaCtaHref: "/contacto",
    brandHeading: "MARXEN Seguros",
    whatsappCtaLabel: "Escribinos por WhatsApp",
    interestHeading: "Link de interés",
    seoHeading: "Cotizar en Salta",
    autogestionHeading: "Autogestión",
    asistenciaLabel: "Asistencia 24hs:",
    asistenciaPhone: "0810 222 8887",
    autogestionCtaLabel: "Acceso al Sitio del Asegurado",
    autogestionUrl: "https://autogestion.sancristobal.com.ar",
    legalText:
      "Productor asesor en Salta. No es aseguradora. Pólizas de auto, moto y hogar: San Cristóbal Seguros (SSN 0192). Reclamos:",
    ssnLabel: "SSN",
    ssnUrl: "https://www.argentina.gob.ar/ssn",
    copyrightName: site.name,
    interestLinks: navLinks.map((l, i) => ({
      id: `ft-int-${i + 1}`,
      label: l.label,
      href: l.href,
      enabled: true,
    })),
    seoLinks: seoLinks.map((l, i) => ({
      id: `ft-seo-${i + 1}`,
      label: l.label,
      href: l.href,
      enabled: true,
    })),
    cookieKicker: "Un detalle",
    cookieTitle: "Te escribimos con la cotización",
    cookieText:
      "Confirmá y guardamos esta visita. Si dejás tu WhatsApp, te contactamos nosotros. Sin spam.",
    cookieAcceptLabel: "Confirmar",
    cookieLaterLabel: "Ahora no",
  },
  customSections: [],
  homeSections: [
    { key: "hero", enabled: true },
    { key: "companias", enabled: true },
    { key: "productor", enabled: true },
    { key: "pillars", enabled: true },
    { key: "seguros", enabled: true },
    { key: "ctaBand", enabled: true },
    { key: "faqs", enabled: true },
  ],
  pages: {
    quienesSomos: {
      eyebrow: "Quiénes somos",
      zonaLabel: "Zona",
      zonaValue: "Salta Capital",
      ctaPrimaryLabel: "Contactar para más información",
      ctaWhatsappLabel: "Escribir por WhatsApp",
      ctaQuoteLabel: "Cotizar auto",
      companiesEyebrow: "Compañías",
      companiesTitle: "Con las que trabaja",
      companiesDescription: "El mismo productor matriculado cotiza y gestiona estas compañías.",
    },
    contacto: {
      eyebrow: "Contacto",
      title: "Hablemos: MARXEN en Salta",
      description:
        "Estamos para asesorarte en seguros de auto, prepagas y asistencia al viajero. WhatsApp, teléfono o email.",
      formKicker: "Contacto",
      formTitle: "Dejanos tu teléfono",
      formDescription: "Te llamamos o te escribimos por WhatsApp. Sin mail ni datos de más.",
      formButton: "Quiero que me contacten",
      ctaLabel: "Ir a cotizar",
      ctaHref: "/cotizar",
    },
    salud: {
      heroEyebrow: "MARXEN Salud",
      heroTitle: "Prepaga y obra social en Salta",
      heroDescription:
        "Te ayudamos a elegir el plan de Prevención Salud y, si corresponde, a derivar los aportes de tu obra social: monotributo, relación de dependencia o particular.",
      heroCtaLabel: "Comparar A2 y A4",
      heroCtaHref: "#planes-a2-a4",
      comparadorEyebrow: "Prevención Salud",
      comparadorTitle: "Plan A2 vs Plan A4",
      comparadorDescription:
        "Compará de forma clara e interactiva: rehabilitación, odontología, óptica, farmacia y beneficios.",
      planesEyebrow: "Líneas comerciales",
      planesTitle: "Toda la grilla, en simple",
      planesDescription:
        "Desde opciones iniciales hasta premium. A2 y A4 son dos de los planes más consultados.",
      planes: planesSalud.map((p, i) => ({
        id: `salud-plan-${i + 1}`,
        linea: p.linea,
        planes: p.planes,
        ideal: p.ideal,
        puntos: [...p.puntos],
      })),
      obraSocialEyebrow: "Obra social y prepaga",
      obraSocialTitle: "Cómo derivar aportes en Salta",
      obraSocialDescription:
        "Monotributo, relación de dependencia o ingreso particular. MARXEN no es una obra social: te asesora para pasar los aportes a Prevención Salud cuando corresponde.",
      modalidades: modalidadesIngreso.map((m, i) => ({
        id: `salud-mod-${i + 1}`,
        title: m.title,
        text: m.text,
      })),
      faqEyebrow: "Preguntas frecuentes",
      faqTitle: "Respuestas claras, sin vueltas",
      faqDescription: "Lo esencial sobre afiliación, aportes, cartilla, app y coberturas.",
    },
    viajero: {
      heroEyebrow: "MARXEN Viajero",
      heroTitle: "Seguro de viaje y asistencia al viajero en Salta",
      heroDescription:
        "Asistencia médica internacional, espacio Schengen, pérdida de equipaje y orientación 24 hs. Cotizá desde Salta Capital y viajá cubierto.",
      heroCtaLabel: "Cotizar ahora",
      heroCtaHref: "#cotizar-viajero",
      whyEyebrow: "Por qué importa",
      whyTitle: "Un imprevisto no tiene que arruinar el viaje",
      whyDescription:
        "El seguro de viaje cubre emergencias médicas, orientación y logística cuando estás lejos de casa. No reemplaza a la prepaga: se contrata antes de salir. Guía Schengen: cómo cumplir el mínimo de 30.000 EUR desde Salta.",
      whyBullets: [
        "Asistencia médica global",
        "Pérdida de equipaje",
        "Orientación telefónica las 24 horas",
        "Cobertura según destino y duración",
      ],
      panelTitle: "Destino listo.\nAsistencia lista.",
      panelText:
        "Contanos a dónde vas y por cuántos días. Te proponemos la opción más conveniente.",
      partnersEyebrow: "Alianzas",
      partnersTitle: "Partners de confianza",
      partnersDescription:
        "Trabajamos con asistencias reconocidas para que viajes con tranquilidad.",
      partners: [
        {
          id: "partner-go",
          name: "GoAssistance",
          tag: "Asistencia 24 hs",
          text: "Cobertura de emergencias médicas, orientación telefónica y acompañamiento durante tu viaje.",
        },
        {
          id: "partner-nt",
          name: "New Travel",
          tag: "Viajes con respaldo",
          text: "Planes pensados para turismo y desplazamientos, con asistencia clara y alcance internacional.",
        },
      ],
      ctaTitle: "¿Próximo viaje en agenda?",
      ctaText: "Cotizá en minutos y recibí el asesoramiento por WhatsApp.",
      ctaLabel: "Cotizar ahora",
      ctaHref: "#cotizar-viajero",
      faqEyebrow: "Preguntas frecuentes",
      faqTitle: "Antes de viajar",
    },
    segurosPage: {
      heroEyebrow: "MARXEN Seguros",
      heroTitle: "Seguros de auto, moto y hogar en Salta",
      heroDescription:
        "Cotizá online con San Cristóbal: año, marca y modelo. También te asesoramos en comercio, ART, accidentes personales y mala praxis.",
      heroCtaLabel: "Seguro de auto",
      heroCtaHref: "/seguro-de-auto",
      extraEyebrow: "También te asesoramos",
      extraTitle: "Otras coberturas con MARXEN",
      extraDescription:
        "ART, mala praxis y más. Si no está en el cotizador online, te armamos la propuesta a medida.",
      faqTitle: "Preguntas frecuentes de seguros",
    },
    productos: {
      auto: {
        eyebrow: productLandings.auto.eyebrow,
        h1: productLandings.auto.h1,
        lede: productLandings.auto.lede,
        introTitle: productLandings.auto.introTitle,
        intro: productLandings.auto.intro,
        points: productLandings.auto.points.map((p, i) => ({ id: `prod-auto-p-${i + 1}`, ...p })),
        faqs: productLandings.auto.faqs.map((f, i) => ({ id: `prod-auto-f-${i + 1}`, ...f })),
      },
      moto: {
        eyebrow: productLandings.moto.eyebrow,
        h1: productLandings.moto.h1,
        lede: productLandings.moto.lede,
        introTitle: productLandings.moto.introTitle,
        intro: productLandings.moto.intro,
        points: productLandings.moto.points.map((p, i) => ({ id: `prod-moto-p-${i + 1}`, ...p })),
        faqs: productLandings.moto.faqs.map((f, i) => ({ id: `prod-moto-f-${i + 1}`, ...f })),
      },
      hogar: {
        eyebrow: productLandings.hogar.eyebrow,
        h1: productLandings.hogar.h1,
        lede: productLandings.hogar.lede,
        introTitle: productLandings.hogar.introTitle,
        intro: productLandings.hogar.intro,
        points: productLandings.hogar.points.map((p, i) => ({ id: `prod-hogar-p-${i + 1}`, ...p })),
        faqs: productLandings.hogar.faqs.map((f, i) => ({ id: `prod-hogar-f-${i + 1}`, ...f })),
      },
    },
    legal: {
      privacidadTitle: "Política de privacidad",
      privacidadDescription: "MARXEN usa tus datos para cotizar y dar seguimiento. No los vendemos.",
      privacidadIntro:
        "MARXEN es un productor asesor de seguros en Salta Capital, Argentina. Esta política cubre el sitio marxen.com.ar, el cotizador, el chat de WhatsApp y la conexión opcional de Google Calendar en el CRM interno.",
      privacidadVigente: "Vigente desde el 8 de noviembre de 2026.",
      terminosTitle: "Términos del servicio",
      terminosDescription: "Cotizar en MARXEN no obliga a contratar. La póliza la emite la compañía.",
      terminosIntro:
        "El sitio marxen.com.ar es de MARXEN, productor asesor de seguros en Salta Capital. Al usarlo aceptás estas condiciones y la política de privacidad.",
      terminosVigente: "Vigente desde el 22 de septiembre de 2026.",
      pasLegalNote:
        "MARXEN Protección Integral es productor asesor de seguros en Salta Capital. No es compañía aseguradora ni prepaga. Los seguros de auto, moto y hogar se cotizan con San Cristóbal Seguros (matrícula SSN 0192). Reclamos no resueltos ante la aseguradora: Superintendencia de Seguros de la Nación, 0800-666-8400,",
      ssnUrl: "https://www.argentina.gob.ar/ssn",
      ssnLabel: "argentina.gob.ar/ssn",
    },
  },
};

export function cloneCmsContent(content: LandingCmsContent): LandingCmsContent {
  return JSON.parse(JSON.stringify(content)) as LandingCmsContent;
}
