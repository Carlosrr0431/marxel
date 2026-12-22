import type { CmsMediaAsset } from "@/lib/cms/schema";

/**
 * Catálogo curado de assets existentes en /public para usar desde la Biblioteca de Medios
 * incluso antes de subir imágenes nuevas a Supabase Storage.
 */
export const PUBLIC_MEDIA_CATALOG: CmsMediaAsset[] = [
  { name: "marxen-portada.jpg", path: "/brand/marxen-portada.jpg", url: "/brand/marxen-portada.jpg", category: "public" },
  { name: "marcos-gonzalez.jpg", path: "/equipo/marcos-gonzalez.jpg", url: "/equipo/marcos-gonzalez.jpg", category: "public" },
  { name: "marxel-lockup.svg", path: "/brand/marxel-lockup.svg", url: "/brand/marxel-lockup.svg", category: "public" },
  { name: "marxel-lockup-light.svg", path: "/brand/marxel-lockup-light.svg", url: "/brand/marxel-lockup-light.svg", category: "public" },
  { name: "marxel-mark.svg", path: "/brand/marxel-mark.svg", url: "/brand/marxel-mark.svg", category: "public" },
  { name: "marxel-logo-on-dark.png", path: "/brand/marxel-logo-on-dark.png", url: "/brand/marxel-logo-on-dark.png", category: "public" },
  { name: "hero-institucional.jpg", path: "/mail/hero-institucional.jpg", url: "/mail/hero-institucional.jpg", category: "public" },
  { name: "hero-seguros.jpg", path: "/mail/hero-seguros.jpg", url: "/mail/hero-seguros.jpg", category: "public" },
  { name: "hero-salud.jpg", path: "/mail/hero-salud.jpg", url: "/mail/hero-salud.jpg", category: "public" },
  { name: "hero-viajero.jpg", path: "/mail/hero-viajero.jpg", url: "/mail/hero-viajero.jpg", category: "public" },
  { name: "alba.png", path: "/companias/alba.png", url: "/companias/alba.png", category: "public" },
  { name: "caruso.svg", path: "/companias/caruso.svg", url: "/companias/caruso.svg", category: "public" },
  { name: "cnp.jpg", path: "/companias/cnp.jpg", url: "/companias/cnp.jpg", category: "public" },
  { name: "go.svg", path: "/companias/go.svg", url: "/companias/go.svg", category: "public" },
  { name: "mista.png", path: "/companias/mista.png", url: "/companias/mista.png", category: "public" },
  { name: "nivel.png", path: "/companias/nivel.png", url: "/companias/nivel.png", category: "public" },
  { name: "prevencion-salud.svg", path: "/companias/prevencion-salud.svg", url: "/companias/prevencion-salud.svg", category: "public" },
  { name: "prevencion.svg", path: "/companias/prevencion.svg", url: "/companias/prevencion.svg", category: "public" },
  { name: "sancor.svg", path: "/companias/sancor.svg", url: "/companias/sancor.svg", category: "public" },
  { name: "sancristobal.svg", path: "/companias/sancristobal.svg", url: "/companias/sancristobal.svg", category: "public" },
  { name: "smg.svg", path: "/companias/smg.svg", url: "/companias/smg.svg", category: "public" },
];
