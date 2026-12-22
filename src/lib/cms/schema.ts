export type CmsIconName =
  | "shield"
  | "heart"
  | "plane"
  | "car"
  | "bike"
  | "home"
  | "briefcase"
  | "users"
  | "medical"
  | "factory"
  | "star";

export type CmsTone = "navy" | "teal" | "sky";
export type CmsAnnouncementTone = "navy" | "teal" | "gold";
export type CmsCustomType = "banner" | "stats" | "testimonials" | "split" | "features";
export type CmsSectionSurface = "cloud" | "mist" | "navy" | "atmosphere";

export type CmsFaqItem = {
  id: string;
  q: string;
  a: string;
};

export type CmsLinkItem = {
  id: string;
  label: string;
  href: string;
  enabled?: boolean;
};

export type CmsAnnouncementBar = {
  enabled: boolean;
  text: string;
  ctaLabel: string;
  ctaHref: string;
  tone: CmsAnnouncementTone;
};

export type CmsSiteSection = {
  name: string;
  lockup: string;
  tagline: string;
  description: string;
  phone: string;
  phoneLocal: string;
  email: string;
  whatsapp: string;
  location: string;
  mapsUrl: string;
  instagram: string;
  facebook: string;
  logoDarkUrl: string;
  logoLightUrl: string;
  whatsappMessage: string;
  whatsappFabLabel: string;
  announcementBar: CmsAnnouncementBar;
};

export type CmsThemeSection = {
  navy: string;
  navyDeep: string;
  blue: string;
  cta: string;
  ctaHover: string;
  sky: string;
  teal: string;
  mist: string;
  cloud: string;
  gold: string;
};

export type CmsSeoSection = {
  homeTitle: string;
  homeDescription: string;
  homeKeywords: string[];
  shareTitle: string;
  shareDescription: string;
  themeColor: string;
  ogImageUrl: string;
};

export type CmsHeaderSection = {
  segurosLabel: string;
  segurosAllLabel: string;
  companiasLabel: string;
  ctaLabel: string;
  ctaHref: string;
  links: CmsLinkItem[];
};

export type CmsHeroSection = {
  kicker: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  ctaLoadingLabel: string;
  backgroundImageUrl: string;
  badges: string[];
};

export type CmsCompanyItem = {
  slug: string;
  name: string;
  logo: string;
  enabled: boolean;
  showInMarquee: boolean;
  href: string;
  hrefLabel: string;
  description: string;
  searches: string[];
};

export type CmsCompaniasSection = {
  sectionLabel: string;
  pageEyebrow: string;
  pageTitle: string;
  pageDescription: string;
  items: CmsCompanyItem[];
};

export type CmsProductorSection = {
  enabled: boolean;
  eyebrow: string;
  title: string;
  roleLine: string;
  nombre: string;
  rol: string;
  matricula: string;
  foto: string;
  bio: string;
  ctaLabel: string;
  ctaHref: string;
};

export type CmsPillarItem = {
  id: string;
  href: string;
  icon: CmsIconName;
  title: string;
  text: string;
  cta: string;
  tone: CmsTone;
  enabled: boolean;
};

export type CmsPillarsSection = {
  enabled: boolean;
  eyebrow: string;
  title: string;
  description: string;
  items: CmsPillarItem[];
};

export type CmsSeguroItem = {
  slug: string;
  title: string;
  short: string;
  description: string;
  highlights: string[];
  href: string;
  icon: CmsIconName;
  enabled: boolean;
};

export type CmsSegurosSection = {
  enabled: boolean;
  eyebrow: string;
  title: string;
  description: string;
  ctaLabel: string;
  ctaHref: string;
  items: CmsSeguroItem[];
};

export type CmsCtaBandSection = {
  enabled: boolean;
  eyebrow: string;
  title: string;
  description: string;
  emailPrefix: string;
  bullets: string[];
  cardTitle: string;
  cardDescription: string;
  cardCtaLabel: string;
  cardCtaHref: string;
};

export type CmsSaludFaqGroup = {
  id: string;
  titulo: string;
  items: CmsFaqItem[];
};

export type CmsFaqsSection = {
  homeEnabled: boolean;
  homeEyebrow: string;
  homeTitle: string;
  homeDescription: string;
  home: CmsFaqItem[];
  seguros: CmsFaqItem[];
  viajero: CmsFaqItem[];
  contacto: CmsFaqItem[];
  salud: CmsSaludFaqGroup[];
};

export type CmsFooterSection = {
  bajaEnabled: boolean;
  bajaTitle: string;
  bajaDescription: string;
  bajaCtaLabel: string;
  bajaCtaHref: string;
  brandHeading: string;
  whatsappCtaLabel: string;
  interestHeading: string;
  seoHeading: string;
  autogestionHeading: string;
  asistenciaLabel: string;
  asistenciaPhone: string;
  autogestionCtaLabel: string;
  autogestionUrl: string;
  legalText: string;
  ssnLabel: string;
  ssnUrl: string;
  copyrightName: string;
  interestLinks: CmsLinkItem[];
  seoLinks: CmsLinkItem[];
  cookieKicker: string;
  cookieTitle: string;
  cookieText: string;
  cookieAcceptLabel: string;
  cookieLaterLabel: string;
};

export type CmsCustomItem = {
  id: string;
  title: string;
  value: string;
  text: string;
  author: string;
  role: string;
  icon: CmsIconName;
};

export type CmsCustomSection = {
  id: string;
  label: string;
  type: CmsCustomType;
  enabled: boolean;
  eyebrow: string;
  title: string;
  description: string;
  surface: CmsSectionSurface;
  ctaLabel: string;
  ctaHref: string;
  imageUrl: string;
  imageAlt: string;
  imagePosition: "left" | "right";
  items: CmsCustomItem[];
};

export type CmsHomeSectionRef = {
  key: string;
  enabled: boolean;
};

export type CmsSaludPlanCard = {
  id: string;
  linea: string;
  planes: string;
  ideal: string;
  puntos: string[];
};

export type CmsModalidadIngreso = {
  id: string;
  title: string;
  text: string;
};

export type CmsViajeroPartner = {
  id: string;
  name: string;
  tag: string;
  text: string;
};

export type CmsProductLandingEdit = {
  eyebrow: string;
  h1: string;
  lede: string;
  introTitle: string;
  intro: string;
  points: { id: string; title: string; text: string }[];
  faqs: CmsFaqItem[];
};

export type CmsPagesSection = {
  quienesSomos: {
    eyebrow: string;
    zonaLabel: string;
    zonaValue: string;
    ctaPrimaryLabel: string;
    ctaWhatsappLabel: string;
    ctaQuoteLabel: string;
    companiesEyebrow: string;
    companiesTitle: string;
    companiesDescription: string;
  };
  contacto: {
    eyebrow: string;
    title: string;
    description: string;
    formKicker: string;
    formTitle: string;
    formDescription: string;
    formButton: string;
    ctaLabel: string;
    ctaHref: string;
  };
  salud: {
    heroEyebrow: string;
    heroTitle: string;
    heroDescription: string;
    heroCtaLabel: string;
    heroCtaHref: string;
    comparadorEyebrow: string;
    comparadorTitle: string;
    comparadorDescription: string;
    planesEyebrow: string;
    planesTitle: string;
    planesDescription: string;
    planes: CmsSaludPlanCard[];
    obraSocialEyebrow: string;
    obraSocialTitle: string;
    obraSocialDescription: string;
    modalidades: CmsModalidadIngreso[];
    faqEyebrow: string;
    faqTitle: string;
    faqDescription: string;
  };
  viajero: {
    heroEyebrow: string;
    heroTitle: string;
    heroDescription: string;
    heroCtaLabel: string;
    heroCtaHref: string;
    whyEyebrow: string;
    whyTitle: string;
    whyDescription: string;
    whyBullets: string[];
    panelTitle: string;
    panelText: string;
    partnersEyebrow: string;
    partnersTitle: string;
    partnersDescription: string;
    partners: CmsViajeroPartner[];
    ctaTitle: string;
    ctaText: string;
    ctaLabel: string;
    ctaHref: string;
    faqEyebrow: string;
    faqTitle: string;
  };
  segurosPage: {
    heroEyebrow: string;
    heroTitle: string;
    heroDescription: string;
    heroCtaLabel: string;
    heroCtaHref: string;
    extraEyebrow: string;
    extraTitle: string;
    extraDescription: string;
    faqTitle: string;
  };
  productos: {
    auto: CmsProductLandingEdit;
    moto: CmsProductLandingEdit;
    hogar: CmsProductLandingEdit;
  };
  legal: {
    privacidadTitle: string;
    privacidadDescription: string;
    privacidadIntro: string;
    privacidadVigente: string;
    terminosTitle: string;
    terminosDescription: string;
    terminosIntro: string;
    terminosVigente: string;
    pasLegalNote: string;
    ssnUrl: string;
    ssnLabel: string;
  };
};

export type LandingCmsContent = {
  site: CmsSiteSection;
  theme: CmsThemeSection;
  seo: CmsSeoSection;
  header: CmsHeaderSection;
  hero: CmsHeroSection;
  companias: CmsCompaniasSection;
  productor: CmsProductorSection;
  pillars: CmsPillarsSection;
  seguros: CmsSegurosSection;
  ctaBand: CmsCtaBandSection;
  faqs: CmsFaqsSection;
  footer: CmsFooterSection;
  customSections: CmsCustomSection[];
  homeSections: CmsHomeSectionRef[];
  pages: CmsPagesSection;
};

export type CmsTopKey = keyof LandingCmsContent;

export const BUILTIN_HOME_SECTIONS = [
  { key: "hero", label: "Hero y Cotizador" },
  { key: "companias", label: "Marquesina de Compañías" },
  { key: "productor", label: "Productor / Quiénes somos" },
  { key: "pillars", label: "Qué hacemos (Pilares)" },
  { key: "seguros", label: "Coberturas (Seguros)" },
  { key: "ctaBand", label: "Banda CTA / Cotización" },
  { key: "faqs", label: "Preguntas Frecuentes" },
] as const;

export const CMS_SECTION_LABELS: Record<CmsTopKey, string> = {
  site: "Identidad y Contacto",
  theme: "Tema y Colores",
  seo: "SEO y Metadatos",
  header: "Header y Barra",
  hero: "Hero y Cotizador",
  companias: "Compañías",
  productor: "Productor",
  pillars: "Qué hacemos",
  seguros: "Coberturas",
  ctaBand: "Banda CTA",
  faqs: "Preguntas Frecuentes",
  footer: "Footer y Legal",
  customSections: "Bloques Dinámicos",
  homeSections: "Orden de Secciones",
  pages: "Páginas Internas",
};

export const CMS_ICON_OPTIONS: { value: CmsIconName; label: string }[] = [
  { value: "shield", label: "Escudo" },
  { value: "heart", label: "Salud" },
  { value: "plane", label: "Viaje" },
  { value: "car", label: "Auto" },
  { value: "bike", label: "Moto" },
  { value: "home", label: "Hogar" },
  { value: "briefcase", label: "Comercio" },
  { value: "users", label: "Personas" },
  { value: "medical", label: "Médico" },
  { value: "factory", label: "ART / Empresa" },
  { value: "star", label: "Destacado" },
];

export const CMS_THEME_PRESETS: { id: string; name: string; hint: string; theme: CmsThemeSection }[] = [
  {
    id: "marxen-classic",
    name: "MARXEN Clásico",
    hint: "Violeta institucional y celeste",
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
  },
  {
    id: "ocean-trust",
    name: "Océano & Teal",
    hint: "Azul ejecutivo y verde agua",
    theme: {
      navy: "#0f3d5e",
      navyDeep: "#082338",
      blue: "#1b5e8a",
      cta: "#0f3d5e",
      ctaHover: "#0a2b42",
      sky: "#4fc3e0",
      teal: "#14a39a",
      mist: "#eaf4f8",
      cloud: "#f5f9fc",
      gold: "#d4a63a",
    },
  },
  {
    id: "midnight-indigo",
    name: "Índigo Nocturno",
    hint: "Moderno, editorial y contrastado",
    theme: {
      navy: "#1e1b4b",
      navyDeep: "#0f0d2a",
      blue: "#3730a3",
      cta: "#4f46e5",
      ctaHover: "#4338ca",
      sky: "#38bdf8",
      teal: "#0ea5e9",
      mist: "#eef2ff",
      cloud: "#f8fafc",
      gold: "#d97706",
    },
  },
  {
    id: "emerald-care",
    name: "Esmeralda Salud",
    hint: "Cálido, cercano y confiable",
    theme: {
      navy: "#164e4a",
      navyDeep: "#0b2b29",
      blue: "#0f766e",
      cta: "#0f766e",
      ctaHover: "#115e59",
      sky: "#5eead4",
      teal: "#14b8a6",
      mist: "#ecfdf5",
      cloud: "#f6fbfa",
      gold: "#c9972e",
    },
  },
];

export const CMS_PREVIEW_MESSAGE = "MARXEN_CMS_PREVIEW_UPDATE";
export const CMS_SELECT_MESSAGE = "MARXEN_CMS_PREVIEW_SELECT";
export const CMS_PREVIEW_READY = "MARXEN_CMS_PREVIEW_READY";

export type CmsRevisionSummary = {
  id: string;
  created_at: string;
  version: number;
  label: string;
  status: "draft" | "published" | "restored";
  author: string | null;
  changed_sections: string[];
};

export type CmsMediaAsset = {
  name: string;
  path: string;
  url: string;
  category: "public" | "uploaded";
  size?: number;
  updatedAt?: string;
};

export type CmsWorkspacePayload = {
  draft: LandingCmsContent;
  published: LandingCmsContent;
  version: number;
  publishedAt: string | null;
  publishedBy: string | null;
  draftUpdatedAt: string | null;
  changedSections: CmsTopKey[];
  hasUnpublishedChanges: boolean;
  tableReady: boolean;
  storageReady: boolean;
  warning?: string;
  revisions: CmsRevisionSummary[];
};

const HEX_COLOR_RE = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;

export function sanitizeHexColor(value: unknown, fallback: string): string {
  if (typeof value !== "string") return fallback;
  const trimmed = value.trim();
  return HEX_COLOR_RE.test(trimmed) ? trimmed : fallback;
}

export function sanitizeHref(value: unknown, fallback = "/"): string {
  if (typeof value !== "string") return fallback;
  const trimmed = value.trim();
  if (!trimmed) return fallback;
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return trimmed;
  if (trimmed.startsWith("#")) return trimmed;
  if (/^(https?:|mailto:|tel:)/i.test(trimmed)) return trimmed;
  return fallback;
}

export function sanitizeImageUrl(value: unknown, fallback = ""): string {
  if (typeof value !== "string") return fallback;
  const trimmed = value.trim();
  if (!trimmed) return "";
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return trimmed;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return fallback;
}

export function buildThemeCss(theme: CmsThemeSection): string {
  const vars: [string, string][] = [
    ["--navy", sanitizeHexColor(theme.navy, "#352872")],
    ["--navy-deep", sanitizeHexColor(theme.navyDeep, "#1a1038")],
    ["--blue", sanitizeHexColor(theme.blue, "#4a3091")],
    ["--cta", sanitizeHexColor(theme.cta, "#352872")],
    ["--cta-hover", sanitizeHexColor(theme.ctaHover, "#2a1d5c")],
    ["--sky", sanitizeHexColor(theme.sky, "#5fc4e5")],
    ["--teal", sanitizeHexColor(theme.teal, "#3ab4d9")],
    ["--teal-soft", sanitizeHexColor(theme.sky, "#5fc4e5")],
    ["--mist", sanitizeHexColor(theme.mist, "#f1eef8")],
    ["--cloud", sanitizeHexColor(theme.cloud, "#f7f8fc")],
    ["--background", sanitizeHexColor(theme.cloud, "#f7f8fc")],
    ["--gold", sanitizeHexColor(theme.gold, "#c4a035")],
  ];
  return `:root{${vars.map(([k, v]) => `${k}:${v}`).join(";")};}`;
}

export function computeChangedSections(
  draft: LandingCmsContent,
  published: LandingCmsContent
): CmsTopKey[] {
  const keys = Object.keys(CMS_SECTION_LABELS) as CmsTopKey[];
  return keys.filter((key) => JSON.stringify(draft[key]) !== JSON.stringify(published[key]));
}

export function createCmsId(prefix = "item"): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now().toString(36)}-${rand}`;
}

export function isCmsIconName(value: unknown): value is CmsIconName {
  return typeof value === "string" && CMS_ICON_OPTIONS.some((o) => o.value === value);
}

export function buildWhatsappHref(phone: string, message: string): string {
  const digits = phone.replace(/\D/g, "") || "5493875724473";
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export const CMS_SETUP_SQL = `-- Copiar y ejecutar en Supabase -> SQL Editor -> New query -> Run
-- También está guardado en supabase/landing_cms.sql

create extension if not exists "pgcrypto";

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table if not exists public.landing_cms (
  id text primary key default 'default',
  published_content jsonb not null default '{}'::jsonb,
  draft_content jsonb not null default '{}'::jsonb,
  published_at timestamptz,
  published_by text,
  draft_updated_at timestamptz not null default now(),
  version int not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists landing_cms_set_updated_at on public.landing_cms;
create trigger landing_cms_set_updated_at
  before update on public.landing_cms
  for each row execute function public.set_updated_at();

create table if not exists public.landing_cms_revisions (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  cms_id text not null default 'default' references public.landing_cms (id) on delete cascade,
  version int not null,
  label text not null default 'Publicación',
  status text not null default 'published' check (status in ('draft', 'published', 'restored')),
  content jsonb not null,
  author text,
  changed_sections text[] not null default '{}'
);

create index if not exists landing_cms_revisions_created_idx
  on public.landing_cms_revisions (created_at desc);

alter table public.landing_cms enable row level security;
alter table public.landing_cms_revisions enable row level security;

drop policy if exists "landing_cms_all" on public.landing_cms;
create policy "landing_cms_all" on public.landing_cms
  for all to anon, authenticated using (true) with check (true);

drop policy if exists "landing_cms_revisions_all" on public.landing_cms_revisions;
create policy "landing_cms_revisions_all" on public.landing_cms_revisions
  for all to anon, authenticated using (true) with check (true);

grant select, insert, update, delete on table public.landing_cms to anon, authenticated, service_role;
grant select, insert, update, delete on table public.landing_cms_revisions to anon, authenticated, service_role;

do $$
begin
  insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
  values (
    'cms-media', 'cms-media', true, 5242880,
    array['image/jpeg','image/png','image/webp','image/gif','image/svg+xml','image/avif']
  )
  on conflict (id) do update set public = true, file_size_limit = 5242880;
exception when others then null;
end $$;

do $$
begin
  drop policy if exists "cms_media_public_read" on storage.objects;
  create policy "cms_media_public_read" on storage.objects for select to public using (bucket_id = 'cms-media');
  drop policy if exists "cms_media_insert" on storage.objects;
  create policy "cms_media_insert" on storage.objects for insert to anon, authenticated, service_role with check (bucket_id = 'cms-media');
  drop policy if exists "cms_media_delete" on storage.objects;
  create policy "cms_media_delete" on storage.objects for delete to anon, authenticated, service_role using (bucket_id = 'cms-media');
exception when others then null;
end $$;`;
