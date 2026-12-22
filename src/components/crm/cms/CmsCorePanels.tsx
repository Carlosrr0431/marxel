"use client";

import { useState } from "react";
import { DEFAULT_CMS_CONTENT } from "@/lib/cms/defaults";
import {
  BUILTIN_HOME_SECTIONS,
  CMS_THEME_PRESETS,
  createCmsId,
  type CmsAnnouncementTone,
  type CmsCustomSection,
  type CmsTone,
  type LandingCmsContent,
} from "@/lib/cms/schema";
import {
  CollapsibleCard,
  ColorField,
  Field,
  IconPicker,
  ImagePickerField,
  LinkEditorList,
  SectionCard,
  StringListEditor,
  TextAreaField,
  ToggleSwitch,
} from "@/components/crm/cms/CmsPrimitives";

export type PanelCommonProps = {
  content: LandingCmsContent;
  onChange: (next: LandingCmsContent) => void;
  onOpenMedia: (cb: (url: string) => void) => void;
  onJumpSection: (panel: string) => void;
};

function moveArray<T>(arr: T[], from: number, to: number): T[] {
  if (to < 0 || to >= arr.length) return arr;
  const copy = [...arr];
  const [item] = copy.splice(from, 1);
  copy.splice(to, 0, item);
  return copy;
}

export function HomeSectionsPanel({
  content,
  onChange,
  onJumpSection,
}: PanelCommonProps) {
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const customMap = new Map(content.customSections.map((c) => [c.id, c]));
  const builtinMap = new Map<string, string>(
    BUILTIN_HOME_SECTIONS.map((s) => [s.key, s.label])
  );

  function toggle(idx: number) {
    const nextRefs = [...content.homeSections];
    nextRefs[idx] = { ...nextRefs[idx], enabled: !nextRefs[idx].enabled };
    onChange({ ...content, homeSections: nextRefs });
  }

  function move(idx: number, dir: -1 | 1) {
    onChange({
      ...content,
      homeSections: moveArray(content.homeSections, idx, idx + dir),
    });
  }

  return (
    <div className="space-y-4">
      <SectionCard
        title="Estructura y orden de la Home"
        description="Arrastrá o usá las flechas para reordenar las secciones de la página principal. Activá o desactivá cualquiera en tiempo real."
        actions={
          <button
            type="button"
            className="cms-mini-btn cms-mini-btn--primary"
            onClick={() => onJumpSection("customSections")}
          >
            + Bloque dinámico
          </button>
        }
      >
        <ul className="space-y-2">
          {content.homeSections.map((ref, idx) => {
            const isCustom = ref.key.startsWith("custom:");
            const customObj = isCustom ? customMap.get(ref.key.slice(7)) : undefined;
            const label = isCustom
              ? `Bloque: ${customObj?.label || customObj?.title || "Personalizado"}`
              : builtinMap.get(ref.key) || ref.key;
            const targetPanel = isCustom ? "customSections" : ref.key;

            return (
              <li
                key={ref.key}
                draggable
                onDragStart={() => setDragIdx(idx)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => {
                  if (dragIdx === null || dragIdx === idx) return;
                  onChange({
                    ...content,
                    homeSections: moveArray(content.homeSections, dragIdx, idx),
                  });
                  setDragIdx(null);
                }}
                onDragEnd={() => setDragIdx(null)}
                className={`flex items-center gap-2.5 rounded-2xl border px-3 py-2.5 transition ${
                  dragIdx === idx
                    ? "border-[var(--teal)] bg-aqua/40 opacity-80"
                    : ref.enabled
                      ? "border-line bg-white hover:border-navy/30"
                      : "border-dashed border-line bg-[#f9f9fd] opacity-65"
                }`}
              >
                <span
                  className="cursor-grab text-sm text-muted select-none active:cursor-grabbing"
                  title="Arrastrar para reordenar"
                  aria-hidden
                >
                  ⋮⋮
                </span>
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-mist text-[10px] font-bold text-navy">
                  {idx + 1}
                </span>
                <button
                  type="button"
                  onClick={() => onJumpSection(targetPanel)}
                  className="min-w-0 flex-1 text-left"
                >
                  <span className="block truncate text-xs font-semibold text-navy hover:underline">
                    {label}
                  </span>
                  <span className="block text-[10px] text-muted">
                    {isCustom ? `Tipo: ${customObj?.type || "custom"}` : "Sección principal"} · Clic para editar
                  </span>
                </button>
                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() => toggle(idx)}
                    className={`cms-icon-mini ${ref.enabled ? "!border-teal/45 !text-teal" : ""}`}
                    title={ref.enabled ? "Ocultar en la Home" : "Mostrar en la Home"}
                  >
                    {ref.enabled ? "●" : "○"}
                  </button>
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => move(idx, -1)}
                    className="cms-icon-mini"
                    title="Subir"
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    disabled={idx === content.homeSections.length - 1}
                    onClick={() => move(idx, 1)}
                    className="cms-icon-mini"
                    title="Bajar"
                  >
                    ↓
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      </SectionCard>
    </div>
  );
}

export function SitePanel({ content, onChange, onOpenMedia }: PanelCommonProps) {
  const s = content.site;
  const patch = (p: Partial<typeof s>) =>
    onChange({ ...content, site: { ...s, ...p } });
  const patchAnn = (p: Partial<typeof s.announcementBar>) =>
    onChange({
      ...content,
      site: { ...s, announcementBar: { ...s.announcementBar, ...p } },
    });

  return (
    <div className="space-y-4">
      <SectionCard
        title="Marca e identidad"
        description="Datos globales que aparecen en header, footer, WhatsApp, correos y metadatos."
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Nombre corto" value={s.name} onChange={(v) => patch({ name: v })} />
          <Field label="Nombre completo / Lockup" value={s.lockup} onChange={(v) => patch({ lockup: v })} />
        </div>
        <TextAreaField
          label="Tagline institucional"
          value={s.tagline}
          onChange={(v) => patch({ tagline: v })}
          rows={2}
        />
        <TextAreaField
          label="Descripción corta del sitio"
          value={s.description}
          onChange={(v) => patch({ description: v })}
          rows={2}
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <ImagePickerField
            label="Logo versión oscura (fondos claros)"
            value={s.logoDarkUrl}
            onChange={(v) => patch({ logoDarkUrl: v })}
            onOpenLibrary={onOpenMedia}
            clearable={false}
          />
          <ImagePickerField
            label="Logo versión clara (fondos oscuros)"
            value={s.logoLightUrl}
            onChange={(v) => patch({ logoLightUrl: v })}
            onOpenLibrary={onOpenMedia}
            clearable={false}
          />
        </div>
      </SectionCard>

      <SectionCard
        title="Contacto, WhatsApp y redes"
        description="Al cambiar un teléfono o link aquí se actualiza en toda la landing y en el botón flotante."
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Teléfono internacional" value={s.phone} onChange={(v) => patch({ phone: v })} placeholder="+54 9 387 572-4473" />
          <Field label="Teléfono visible local" value={s.phoneLocal} onChange={(v) => patch({ phoneLocal: v })} placeholder="0387 572-4473" />
          <Field label="Email público" type="email" value={s.email} onChange={(v) => patch({ email: v })} />
          <Field label="WhatsApp (solo dígitos, con 549)" value={s.whatsapp} onChange={(v) => patch({ whatsapp: v.replace(/\D/g, "") })} />
        </div>
        <Field label="Ubicación" value={s.location} onChange={(v) => patch({ location: v })} />
        <div className="grid gap-3 sm:grid-cols-3">
          <Field label="URL Google Maps" type="url" value={s.mapsUrl} onChange={(v) => patch({ mapsUrl: v })} />
          <Field label="URL Instagram" type="url" value={s.instagram} onChange={(v) => patch({ instagram: v })} />
          <Field label="URL Facebook" type="url" value={s.facebook} onChange={(v) => patch({ facebook: v })} />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Etiqueta botón flotante WA" value={s.whatsappFabLabel} onChange={(v) => patch({ whatsappFabLabel: v })} />
          <Field label="Mensaje predeterminado WA" value={s.whatsappMessage} onChange={(v) => patch({ whatsappMessage: v })} />
        </div>
      </SectionCard>

      <SectionCard
        title="Barra superior de anuncios (opcional)"
        description="Mostrá promociones, avisos o llamadas a la acción arriba del menú."
      >
        <ToggleSwitch
          label="Activar barra de anuncios"
          description="Aparece en todas las páginas públicas encima del header."
          checked={s.announcementBar.enabled}
          onChange={(v) => patchAnn({ enabled: v })}
        />
        <Field label="Mensaje" value={s.announcementBar.text} onChange={(v) => patchAnn({ text: v })} />
        <div className="grid gap-3 sm:grid-cols-3">
          <Field label="Texto botón" value={s.announcementBar.ctaLabel} onChange={(v) => patchAnn({ ctaLabel: v })} />
          <Field label="Enlace" value={s.announcementBar.ctaHref} onChange={(v) => patchAnn({ ctaHref: v })} />
          <label className="block space-y-1.5">
            <span className="block text-xs font-semibold text-navy">Estilo</span>
            <select
              value={s.announcementBar.tone}
              onChange={(e) => patchAnn({ tone: e.target.value as CmsAnnouncementTone })}
              className="cms-input"
            >
              <option value="navy">Oscuro (Navy)</option>
              <option value="teal">Teal / Celeste</option>
              <option value="gold">Dorado destacado</option>
            </select>
          </label>
        </div>
      </SectionCard>
    </div>
  );
}

export function ThemePanel({ content, onChange }: PanelCommonProps) {
  const t = content.theme;
  const def = DEFAULT_CMS_CONTENT.theme;
  const patch = (p: Partial<typeof t>) =>
    onChange({ ...content, theme: { ...t, ...p } });

  return (
    <div className="space-y-4">
      <SectionCard
        title="Paletas rápidas (Presets)"
        description="Probá una identidad visual completa en 1 clic y ajustá cada color si querés."
      >
        <div className="grid gap-2.5 sm:grid-cols-2">
          {CMS_THEME_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => onChange({ ...content, theme: { ...preset.theme } })}
              className="flex items-center gap-3 rounded-2xl border border-line bg-[#fafafe] p-3 text-left transition hover:border-navy/40 hover:shadow-sm"
            >
              <div className="flex -space-x-1.5">
                {[preset.theme.navy, preset.theme.blue, preset.theme.teal, preset.theme.sky].map((hex, i) => (
                  <span
                    key={`${preset.id}-${i}`}
                    className="h-7 w-7 rounded-full border-2 border-white shadow-xs"
                    style={{ background: hex }}
                  />
                ))}
              </div>
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-navy">{preset.name}</p>
                <p className="truncate text-[11px] text-muted">{preset.hint}</p>
              </div>
            </button>
          ))}
        </div>
      </SectionCard>

      <SectionCard
        title="Colores de la landing"
        description="Los cambios se reflejan instantáneamente en la vista previa mediante variables CSS."
        actions={
          <button
            type="button"
            className="cms-mini-btn"
            onClick={() => onChange({ ...content, theme: { ...def } })}
          >
            Volver al original
          </button>
        }
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <ColorField label="Primario (Navy)" value={t.navy} defaultValue={def.navy} onChange={(v) => patch({ navy: v })} />
          <ColorField label="Primario profundo" value={t.navyDeep} defaultValue={def.navyDeep} onChange={(v) => patch({ navyDeep: v })} />
          <ColorField label="Secundario (Blue)" value={t.blue} defaultValue={def.blue} onChange={(v) => patch({ blue: v })} />
          <ColorField label="Botón CTA" value={t.cta} defaultValue={def.cta} onChange={(v) => patch({ cta: v })} />
          <ColorField label="Botón CTA hover" value={t.ctaHover} defaultValue={def.ctaHover} onChange={(v) => patch({ ctaHover: v })} />
          <ColorField label="Acento (Teal)" value={t.teal} defaultValue={def.teal} onChange={(v) => patch({ teal: v })} />
          <ColorField label="Celeste (Sky)" value={t.sky} defaultValue={def.sky} onChange={(v) => patch({ sky: v })} />
          <ColorField label="Dorado (Gold)" value={t.gold} defaultValue={def.gold} onChange={(v) => patch({ gold: v })} />
          <ColorField label="Superficie suave (Mist)" value={t.mist} defaultValue={def.mist} onChange={(v) => patch({ mist: v })} />
          <ColorField label="Fondo general (Cloud)" value={t.cloud} defaultValue={def.cloud} onChange={(v) => patch({ cloud: v })} />
        </div>
      </SectionCard>
    </div>
  );
}

export function HeaderPanel({ content, onChange }: PanelCommonProps) {
  const h = content.header;
  const patch = (p: Partial<typeof h>) =>
    onChange({ ...content, header: { ...h, ...p } });

  return (
    <div className="space-y-4">
      <SectionCard
        title="Barra de navegación superior"
        description="Editá los menús desplegables y el botón principal del header."
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Etiqueta menú Seguros" value={h.segurosLabel} onChange={(v) => patch({ segurosLabel: v })} />
          <Field label="Texto 'Ver todos'" value={h.segurosAllLabel} onChange={(v) => patch({ segurosAllLabel: v })} />
          <Field label="Etiqueta menú Compañías" value={h.companiasLabel} onChange={(v) => patch({ companiasLabel: v })} />
          <Field label="Texto botón CTA" value={h.ctaLabel} onChange={(v) => patch({ ctaLabel: v })} />
        </div>
        <Field label="Destino botón CTA" value={h.ctaHref} onChange={(v) => patch({ ctaHref: v })} placeholder="/#cotizar-auto" />
      </SectionCard>

      <LinkEditorList
        title="Enlaces directos del menú"
        description="Se muestran junto a los desplegables de Seguros y Compañías (desktop y móvil)."
        links={h.links}
        onChange={(links) => patch({ links })}
      />
    </div>
  );
}

export function HeroPanel({ content, onChange, onOpenMedia }: PanelCommonProps) {
  const h = content.hero;
  const patch = (p: Partial<typeof h>) =>
    onChange({ ...content, hero: { ...h, ...p } });

  return (
    <div className="space-y-4">
      <SectionCard
        title="Hero Principal y Cotizador"
        description="Personalizá los titulares, el botón, los badges y una imagen de portada opcional."
      >
        <Field label="Kicker superior (opcional)" value={h.kicker} onChange={(v) => patch({ kicker: v })} placeholder="Ej: Salta Capital · 100% Online" />
        <Field label="Título principal (H1)" value={h.title} onChange={(v) => patch({ title: v })} counter={{ ideal: 36, max: 70 }} />
        <TextAreaField label="Subtítulo" value={h.subtitle} onChange={(v) => patch({ subtitle: v })} rows={2} />
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Texto del botón cotizar" value={h.ctaLabel} onChange={(v) => patch({ ctaLabel: v })} />
          <Field label="Texto mientras cotiza" value={h.ctaLoadingLabel} onChange={(v) => patch({ ctaLoadingLabel: v })} />
        </div>
        <ImagePickerField
          label="Imagen de fondo del Hero (opcional)"
          value={h.backgroundImageUrl}
          onChange={(v) => patch({ backgroundImageUrl: v })}
          onOpenLibrary={onOpenMedia}
          hint="Si la dejás vacía se muestra el degradado institucional actual. Con imagen se aplica un scrim oscuro automático."
        />
        <StringListEditor
          label="Badges de confianza (chips opcionales)"
          items={h.badges}
          onChange={(badges) => patch({ badges })}
          placeholder="Ej: Respuesta inmediata"
        />
      </SectionCard>
    </div>
  );
}

export function CompaniasPanel({ content, onChange, onOpenMedia }: PanelCommonProps) {
  const c = content.companias;
  const patch = (p: Partial<typeof c>) =>
    onChange({ ...content, companias: { ...c, ...p } });

  return (
    <div className="space-y-4">
      <SectionCard
        title="Textos de la marquesina y página /companias"
      >
        <Field label="Etiqueta marquesina (Home)" value={c.sectionLabel} onChange={(v) => patch({ sectionLabel: v })} />
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Eyebrow página /companias" value={c.pageEyebrow} onChange={(v) => patch({ pageEyebrow: v })} />
          <Field label="Título página /companias" value={c.pageTitle} onChange={(v) => patch({ pageTitle: v })} />
        </div>
        <TextAreaField label="Descripción /companias" value={c.pageDescription} onChange={(v) => patch({ pageDescription: v })} rows={2} />
      </SectionCard>

      <SectionCard
        title={`Compañías (${c.items.length})`}
        description="Controlá qué logos aparecen en la marquesina, en el header y su perfil completo en /companias."
        actions={
          <button
            type="button"
            className="cms-mini-btn cms-mini-btn--primary"
            onClick={() =>
              patch({
                items: [
                  ...c.items,
                  {
                    slug: createCmsId("comp"),
                    name: "Nueva Compañía",
                    logo: "",
                    enabled: true,
                    showInMarquee: true,
                    href: "/contacto",
                    hrefLabel: "Consultar",
                    description: "",
                    searches: [],
                  },
                ],
              })
            }
          >
            + Compañía
          </button>
        }
      >
        <div className="space-y-2.5">
          {c.items.map((item, idx) => (
            <CollapsibleCard
              key={item.slug + idx}
              title={item.name}
              subtitle={item.showInMarquee ? "En marquesina + /companias" : "Solo /companias"}
              badge={item.enabled ? undefined : "Oculta"}
              enabled={item.enabled}
              onToggleEnabled={(next) => {
                const items = [...c.items];
                items[idx] = { ...item, enabled: next };
                patch({ items });
              }}
              onMoveUp={idx > 0 ? () => patch({ items: moveArray(c.items, idx, idx - 1) }) : undefined}
              onMoveDown={idx < c.items.length - 1 ? () => patch({ items: moveArray(c.items, idx, idx + 1) }) : undefined}
              onDelete={() => patch({ items: c.items.filter((_, i) => i !== idx) })}
            >
              <div className="grid gap-3 sm:grid-cols-2">
                <Field
                  label="Nombre"
                  value={item.name}
                  onChange={(v) => {
                    const items = [...c.items];
                    items[idx] = { ...item, name: v };
                    patch({ items });
                  }}
                />
                <Field
                  label="Slug (ancla)"
                  value={item.slug}
                  onChange={(v) => {
                    const items = [...c.items];
                    items[idx] = { ...item, slug: v.toLowerCase().replace(/[^a-z0-9-_]/g, "") };
                    patch({ items });
                  }}
                />
              </div>
              <ImagePickerField
                label="Logo"
                value={item.logo}
                onChange={(v) => {
                  const items = [...c.items];
                  items[idx] = { ...item, logo: v };
                  patch({ items });
                }}
                onOpenLibrary={onOpenMedia}
              />
              <ToggleSwitch
                label="Mostrar en marquesina de la Home"
                checked={item.showInMarquee}
                onChange={(v) => {
                  const items = [...c.items];
                  items[idx] = { ...item, showInMarquee: v };
                  patch({ items });
                }}
              />
              <TextAreaField
                label="Descripción en /companias"
                value={item.description}
                rows={2}
                onChange={(v) => {
                  const items = [...c.items];
                  items[idx] = { ...item, description: v };
                  patch({ items });
                }}
              />
              <div className="grid gap-3 sm:grid-cols-2">
                <Field
                  label="Texto enlace"
                  value={item.hrefLabel}
                  onChange={(v) => {
                    const items = [...c.items];
                    items[idx] = { ...item, hrefLabel: v };
                    patch({ items });
                  }}
                />
                <Field
                  label="URL destino"
                  value={item.href}
                  onChange={(v) => {
                    const items = [...c.items];
                    items[idx] = { ...item, href: v };
                    patch({ items });
                  }}
                />
              </div>
              <StringListEditor
                label="Búsquedas SEO relacionadas"
                items={item.searches}
                onChange={(searches) => {
                  const items = [...c.items];
                  items[idx] = { ...item, searches };
                  patch({ items });
                }}
                placeholder="Ej: San Cristóbal Salta"
              />
            </CollapsibleCard>
          ))}
        </div>
      </SectionCard>
    </div>
  );
}

export function ProductorPanel({ content, onChange, onOpenMedia }: PanelCommonProps) {
  const p = content.productor;
  const patch = (u: Partial<typeof p>) =>
    onChange({ ...content, productor: { ...p, ...u } });

  return (
    <SectionCard
      title="Productor / Quiénes somos"
      description="Edita la banda de presentación en la Home y los datos principales de /quienes-somos."
    >
      <ToggleSwitch
        label="Mostrar esta banda en la Home"
        checked={p.enabled}
        onChange={(v) => patch({ enabled: v })}
      />
      <ImagePickerField
        label="Foto del productor"
        value={p.foto}
        onChange={(v) => patch({ foto: v })}
        onOpenLibrary={onOpenMedia}
      />
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Nombre" value={p.nombre} onChange={(v) => patch({ nombre: v })} />
        <Field label="Matrícula" value={p.matricula} onChange={(v) => patch({ matricula: v })} />
        <Field label="Rol" value={p.rol} onChange={(v) => patch({ rol: v })} />
        <Field label="Eyebrow" value={p.eyebrow} onChange={(v) => patch({ eyebrow: v })} />
      </div>
      <Field label="Título en la Home" value={p.title} onChange={(v) => patch({ title: v })} />
      <Field label="Sublínea en la Home" value={p.roleLine} onChange={(v) => patch({ roleLine: v })} />
      <TextAreaField label="Biografía (/quienes-somos)" value={p.bio} onChange={(v) => patch({ bio: v })} rows={3} />
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Texto botón" value={p.ctaLabel} onChange={(v) => patch({ ctaLabel: v })} />
        <Field label="Enlace botón" value={p.ctaHref} onChange={(v) => patch({ ctaHref: v })} />
      </div>
    </SectionCard>
  );
}

export function PillarsPanel({ content, onChange }: PanelCommonProps) {
  const pil = content.pillars;
  const patch = (u: Partial<typeof pil>) =>
    onChange({ ...content, pillars: { ...pil, ...u } });

  return (
    <div className="space-y-4">
      <SectionCard title="Sección 'Qué hacemos' (Pilares)">
        <ToggleSwitch label="Mostrar sección en la Home" checked={pil.enabled} onChange={(v) => patch({ enabled: v })} />
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Eyebrow" value={pil.eyebrow} onChange={(v) => patch({ eyebrow: v })} />
          <Field label="Título" value={pil.title} onChange={(v) => patch({ title: v })} />
        </div>
        <TextAreaField label="Descripción" value={pil.description} onChange={(v) => patch({ description: v })} rows={2} />
      </SectionCard>

      <SectionCard
        title={`Tarjetas de pilares (${pil.items.length})`}
        actions={
          <button
            type="button"
            className="cms-mini-btn cms-mini-btn--primary"
            onClick={() =>
              patch({
                items: [
                  ...pil.items,
                  {
                    id: createCmsId("pillar"),
                    href: "/seguros",
                    icon: "shield",
                    title: "Nuevo pilar",
                    text: "Descripción breve de esta unidad.",
                    cta: "Ver más",
                    tone: "navy",
                    enabled: true,
                  },
                ],
              })
            }
          >
            + Pilar
          </button>
        }
      >
        <div className="space-y-2.5">
          {pil.items.map((item, idx) => (
            <CollapsibleCard
              key={item.id}
              title={item.title}
              subtitle={item.href}
              badge={item.tone}
              enabled={item.enabled}
              defaultOpen={idx === 0}
              onToggleEnabled={(v) => {
                const items = [...pil.items];
                items[idx] = { ...item, enabled: v };
                patch({ items });
              }}
              onMoveUp={idx > 0 ? () => patch({ items: moveArray(pil.items, idx, idx - 1) }) : undefined}
              onMoveDown={idx < pil.items.length - 1 ? () => patch({ items: moveArray(pil.items, idx, idx + 1) }) : undefined}
              onDuplicate={() =>
                patch({
                  items: [
                    ...pil.items,
                    { ...item, id: createCmsId("pillar"), title: `${item.title} (copia)` },
                  ],
                })
              }
              onDelete={() => patch({ items: pil.items.filter((_, i) => i !== idx) })}
            >
              <div className="grid gap-3 sm:grid-cols-2">
                <Field
                  label="Título"
                  value={item.title}
                  onChange={(v) => {
                    const items = [...pil.items];
                    items[idx] = { ...item, title: v };
                    patch({ items });
                  }}
                />
                <label className="block space-y-1.5">
                  <span className="block text-xs font-semibold text-navy">Color / Tono</span>
                  <select
                    value={item.tone}
                    onChange={(e) => {
                      const items = [...pil.items];
                      items[idx] = { ...item, tone: e.target.value as CmsTone };
                      patch({ items });
                    }}
                    className="cms-input"
                  >
                    <option value="navy">Navy (Primario)</option>
                    <option value="teal">Teal (Salud)</option>
                    <option value="sky">Sky (Viaje)</option>
                  </select>
                </label>
              </div>
              <TextAreaField
                label="Texto"
                value={item.text}
                rows={2}
                onChange={(v) => {
                  const items = [...pil.items];
                  items[idx] = { ...item, text: v };
                  patch({ items });
                }}
              />
              <div className="grid gap-3 sm:grid-cols-2">
                <Field
                  label="Texto botón"
                  value={item.cta}
                  onChange={(v) => {
                    const items = [...pil.items];
                    items[idx] = { ...item, cta: v };
                    patch({ items });
                  }}
                />
                <Field
                  label="Enlace"
                  value={item.href}
                  onChange={(v) => {
                    const items = [...pil.items];
                    items[idx] = { ...item, href: v };
                    patch({ items });
                  }}
                />
              </div>
              <IconPicker
                value={item.icon}
                onChange={(icon) => {
                  const items = [...pil.items];
                  items[idx] = { ...item, icon };
                  patch({ items });
                }}
              />
            </CollapsibleCard>
          ))}
        </div>
      </SectionCard>
    </div>
  );
}

export function SegurosPanel({ content, onChange }: PanelCommonProps) {
  const seg = content.seguros;
  const patch = (u: Partial<typeof seg>) =>
    onChange({ ...content, seguros: { ...seg, ...u } });

  return (
    <div className="space-y-4">
      <SectionCard title="Encabezado de Coberturas (Home)">
        <ToggleSwitch label="Mostrar sección en la Home" checked={seg.enabled} onChange={(v) => patch({ enabled: v })} />
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Eyebrow" value={seg.eyebrow} onChange={(v) => patch({ eyebrow: v })} />
          <Field label="Título" value={seg.title} onChange={(v) => patch({ title: v })} />
        </div>
        <TextAreaField label="Descripción" value={seg.description} onChange={(v) => patch({ description: v })} rows={2} />
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Texto botón" value={seg.ctaLabel} onChange={(v) => patch({ ctaLabel: v })} />
          <Field label="Enlace botón" value={seg.ctaHref} onChange={(v) => patch({ ctaHref: v })} />
        </div>
      </SectionCard>

      <SectionCard
        title={`Catálogo de coberturas (${seg.items.length})`}
        description="Se sincroniza con la grilla de la Home, el menú desplegable del Header y la página /seguros."
        actions={
          <button
            type="button"
            className="cms-mini-btn cms-mini-btn--primary"
            onClick={() =>
              patch({
                items: [
                  ...seg.items,
                  {
                    slug: createCmsId("seguro"),
                    title: "Nueva cobertura",
                    short: "Descripción corta",
                    description: "Detalle completo de esta cobertura.",
                    highlights: ["Asesoramiento local"],
                    href: "/seguros",
                    icon: "shield",
                    enabled: true,
                  },
                ],
              })
            }
          >
            + Cobertura
          </button>
        }
      >
        <div className="space-y-2.5">
          {seg.items.map((item, idx) => (
            <CollapsibleCard
              key={item.slug + idx}
              title={item.title}
              subtitle={item.short}
              enabled={item.enabled}
              onToggleEnabled={(v) => {
                const items = [...seg.items];
                items[idx] = { ...item, enabled: v };
                patch({ items });
              }}
              onMoveUp={idx > 0 ? () => patch({ items: moveArray(seg.items, idx, idx - 1) }) : undefined}
              onMoveDown={idx < seg.items.length - 1 ? () => patch({ items: moveArray(seg.items, idx, idx + 1) }) : undefined}
              onDuplicate={() =>
                patch({
                  items: [
                    ...seg.items,
                    {
                      ...item,
                      slug: createCmsId("seguro"),
                      title: `${item.title} (copia)`,
                    },
                  ],
                })
              }
              onDelete={() => patch({ items: seg.items.filter((_, i) => i !== idx) })}
            >
              <div className="grid gap-3 sm:grid-cols-2">
                <Field
                  label="Título"
                  value={item.title}
                  onChange={(v) => {
                    const items = [...seg.items];
                    items[idx] = { ...item, title: v };
                    patch({ items });
                  }}
                />
                <Field
                  label="Bajada corta (Home)"
                  value={item.short}
                  onChange={(v) => {
                    const items = [...seg.items];
                    items[idx] = { ...item, short: v };
                    patch({ items });
                  }}
                />
              </div>
              <TextAreaField
                label="Descripción completa (/seguros)"
                value={item.description}
                rows={2}
                onChange={(v) => {
                  const items = [...seg.items];
                  items[idx] = { ...item, description: v };
                  patch({ items });
                }}
              />
              <Field
                label="Enlace"
                value={item.href}
                onChange={(v) => {
                  const items = [...seg.items];
                  items[idx] = { ...item, href: v };
                  patch({ items });
                }}
              />
              <IconPicker
                value={item.icon}
                onChange={(icon) => {
                  const items = [...seg.items];
                  items[idx] = { ...item, icon };
                  patch({ items });
                }}
              />
              <StringListEditor
                label="Destacados (/seguros)"
                items={item.highlights}
                onChange={(highlights) => {
                  const items = [...seg.items];
                  items[idx] = { ...item, highlights };
                  patch({ items });
                }}
                placeholder="Ej: Asistencia 24 hs"
              />
            </CollapsibleCard>
          ))}
        </div>
      </SectionCard>
    </div>
  );
}

export function CtaBandPanel({ content, onChange }: PanelCommonProps) {
  const c = content.ctaBand;
  const patch = (u: Partial<typeof c>) =>
    onChange({ ...content, ctaBand: { ...c, ...u } });

  return (
    <div className="space-y-4">
      <SectionCard title="Banda CTA / Cotización (Home)">
        <ToggleSwitch label="Mostrar sección en la Home" checked={c.enabled} onChange={(v) => patch({ enabled: v })} />
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Eyebrow" value={c.eyebrow} onChange={(v) => patch({ eyebrow: v })} />
          <Field label="Título" value={c.title} onChange={(v) => patch({ title: v })} />
        </div>
        <TextAreaField label="Descripción" value={c.description} onChange={(v) => patch({ description: v })} rows={2} />
        <Field label="Prefijo antes del email" value={c.emailPrefix} onChange={(v) => patch({ emailPrefix: v })} />
        <StringListEditor label="Beneficios (lista con punto)" items={c.bullets} onChange={(bullets) => patch({ bullets })} />
      </SectionCard>

      <SectionCard title="Tarjeta lateral de llamada a la acción">
        <Field label="Título tarjeta" value={c.cardTitle} onChange={(v) => patch({ cardTitle: v })} />
        <TextAreaField label="Descripción tarjeta" value={c.cardDescription} onChange={(v) => patch({ cardDescription: v })} rows={2} />
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Texto botón" value={c.cardCtaLabel} onChange={(v) => patch({ cardCtaLabel: v })} />
          <Field label="Enlace botón" value={c.cardCtaHref} onChange={(v) => patch({ cardCtaHref: v })} />
        </div>
      </SectionCard>
    </div>
  );
}

export function FooterPanel({ content, onChange }: PanelCommonProps) {
  const f = content.footer;
  const patch = (u: Partial<typeof f>) =>
    onChange({ ...content, footer: { ...f, ...u } });

  return (
    <div className="space-y-4">
      <SectionCard title="Banda superior del Footer (Baja de póliza)">
        <ToggleSwitch label="Mostrar banda de baja" checked={f.bajaEnabled} onChange={(v) => patch({ bajaEnabled: v })} />
        <Field label="Título" value={f.bajaTitle} onChange={(v) => patch({ bajaTitle: v })} />
        <TextAreaField label="Descripción" value={f.bajaDescription} onChange={(v) => patch({ bajaDescription: v })} rows={2} />
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Texto botón" value={f.bajaCtaLabel} onChange={(v) => patch({ bajaCtaLabel: v })} />
          <Field label="Enlace botón" value={f.bajaCtaHref} onChange={(v) => patch({ bajaCtaHref: v })} />
        </div>
      </SectionCard>

      <SectionCard title="Columnas, autogestión y legal">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Encabezado marca" value={f.brandHeading} onChange={(v) => patch({ brandHeading: v })} />
          <Field label="Texto botón WhatsApp" value={f.whatsappCtaLabel} onChange={(v) => patch({ whatsappCtaLabel: v })} />
          <Field label="Título col. interés" value={f.interestHeading} onChange={(v) => patch({ interestHeading: v })} />
          <Field label="Título col. cotizar" value={f.seoHeading} onChange={(v) => patch({ seoHeading: v })} />
          <Field label="Título col. autogestión" value={f.autogestionHeading} onChange={(v) => patch({ autogestionHeading: v })} />
          <Field label="Etiqueta asistencia" value={f.asistenciaLabel} onChange={(v) => patch({ asistenciaLabel: v })} />
          <Field label="Teléfono asistencia 24hs" value={f.asistenciaPhone} onChange={(v) => patch({ asistenciaPhone: v })} />
          <Field label="Botón autogestión" value={f.autogestionCtaLabel} onChange={(v) => patch({ autogestionCtaLabel: v })} />
        </div>
        <Field label="URL Sitio del Asegurado" type="url" value={f.autogestionUrl} onChange={(v) => patch({ autogestionUrl: v })} />
        <TextAreaField label="Texto legal pie de página" value={f.legalText} onChange={(v) => patch({ legalText: v })} rows={2} />
        <div className="grid gap-3 sm:grid-cols-3">
          <Field label="Copyright nombre" value={f.copyrightName} onChange={(v) => patch({ copyrightName: v })} />
          <Field label="Texto enlace SSN" value={f.ssnLabel} onChange={(v) => patch({ ssnLabel: v })} />
          <Field label="URL SSN" type="url" value={f.ssnUrl} onChange={(v) => patch({ ssnUrl: v })} />
        </div>
      </SectionCard>

      <LinkEditorList
        title="Columna: Link de interés"
        links={f.interestLinks}
        onChange={(interestLinks) => patch({ interestLinks })}
      />

      <LinkEditorList
        title="Columna: Cotizar en Salta"
        links={f.seoLinks}
        onChange={(seoLinks) => patch({ seoLinks })}
      />

      <SectionCard title="Aviso de cookies / contacto flotante">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Kicker" value={f.cookieKicker} onChange={(v) => patch({ cookieKicker: v })} />
          <Field label="Título" value={f.cookieTitle} onChange={(v) => patch({ cookieTitle: v })} />
          <Field label="Botón confirmar" value={f.cookieAcceptLabel} onChange={(v) => patch({ cookieAcceptLabel: v })} />
          <Field label="Botón postergar" value={f.cookieLaterLabel} onChange={(v) => patch({ cookieLaterLabel: v })} />
        </div>
        <TextAreaField label="Texto" value={f.cookieText} onChange={(v) => patch({ cookieText: v })} rows={2} />
      </SectionCard>
    </div>
  );
}

export function newCustomSectionTemplate(type: CmsCustomSection["type"]): CmsCustomSection {
  const id = createCmsId("blk");
  if (type === "stats") {
    return {
      id,
      label: "Métricas clave",
      type,
      enabled: true,
      eyebrow: "Respaldo",
      title: "Números que dan tranquilidad",
      description: "Acompañamiento personalizado en Salta Capital y todo el país.",
      surface: "mist",
      ctaLabel: "",
      ctaHref: "/contacto",
      imageUrl: "",
      imageAlt: "",
      imagePosition: "right",
      items: [
        { id: createCmsId("st"), value: "+10", title: "Compañías líderes", text: "Cotizás comparando opciones reales.", author: "", role: "", icon: "shield" },
        { id: createCmsId("st"), value: "24 hs", title: "Respuesta rápida", text: "Atención directa por WhatsApp.", author: "", role: "", icon: "star" },
        { id: createCmsId("st"), value: "100%", title: "Digital y simple", text: "Desde el celular, sin filas.", author: "", role: "", icon: "car" },
        { id: createCmsId("st"), value: "PAS", title: "Productor matriculado", text: "Matrícula SSN 100282.", author: "", role: "", icon: "users" },
      ],
    };
  }
  if (type === "testimonials") {
    return {
      id,
      label: "Testimonios",
      type,
      enabled: true,
      eyebrow: "Opiniones",
      title: "Lo que dicen nuestros clientes",
      description: "Asesoramiento real antes, durante y después de contratar.",
      surface: "cloud",
      ctaLabel: "",
      ctaHref: "/contacto",
      imageUrl: "",
      imageAlt: "",
      imagePosition: "right",
      items: [
        { id: createCmsId("tm"), value: "★★★★★", title: "", text: "Excelente atención. En 10 minutos comparamos tres opciones para mi auto y quedó todo emitido.", author: "Martín G.", role: "Salta Capital", icon: "star" },
        { id: createCmsId("tm"), value: "★★★★★", title: "", text: "Me ayudaron a derivar aportes de mi monotributo a Prevención Salud sin ningún lío.", author: "Lucía P.", role: "Cerrillos", icon: "star" },
        { id: createCmsId("tm"), value: "★★★★★", title: "", text: "Contraté asistencia al viajero para Europa y me respondieron todas las dudas al toque.", author: "Sofía R.", role: "Salta Capital", icon: "star" },
      ],
    };
  }
  if (type === "split") {
    return {
      id,
      label: "Texto + Imagen",
      type,
      enabled: true,
      eyebrow: "Asesoramiento",
      title: "Te acompañamos en cada siniestro",
      description: "No te dejamos solo con un 0800. Te ayudamos a presentar la denuncia, seguir el trámite y defender tu cobertura.",
      surface: "cloud",
      ctaLabel: "Hablar con un asesor",
      ctaHref: "/contacto",
      imageUrl: "/brand/marxen-portada.jpg",
      imageAlt: "MARXEN asesoramiento en Salta",
      imagePosition: "right",
      items: [
        { id: createCmsId("sp"), value: "", title: "Sin vueltas", text: "Contacto directo por WhatsApp.", author: "", role: "", icon: "shield" },
        { id: createCmsId("sp"), value: "", title: "Transparencia", text: "Te explicamos la letra chica antes de emitir.", author: "", role: "", icon: "star" },
      ],
    };
  }
  if (type === "features") {
    return {
      id,
      label: "Beneficios",
      type,
      enabled: true,
      eyebrow: "Por qué elegirnos",
      title: "Ventajas de cotizar con MARXEN",
      description: "",
      surface: "atmosphere",
      ctaLabel: "Cotizar ahora",
      ctaHref: "/#cotizar-auto",
      imageUrl: "",
      imageAlt: "",
      imagePosition: "right",
      items: [
        { id: createCmsId("ft"), value: "", title: "Comparamos por vos", text: "Evaluamos varias compañías para conseguir el mejor precio-cobertura.", author: "", role: "", icon: "shield" },
        { id: createCmsId("ft"), value: "", title: "Alta digital", text: "Recibís tu póliza y cupón directo en el celular.", author: "", role: "", icon: "car" },
        { id: createCmsId("ft"), value: "", title: "Acompañamiento real", text: "Un productor matriculado siempre disponible.", author: "", role: "", icon: "users" },
      ],
    };
  }
  return {
    id,
    label: "Banner destacado",
    type: "banner",
    enabled: true,
    eyebrow: "Novedad",
    title: "¿Querés revisar cuánto pagás hoy por tu seguro?",
    description: "Mandanos tu póliza actual y comparamos opciones mejores en minutos, sin costo.",
    surface: "navy",
    ctaLabel: "Comparar mi póliza",
    ctaHref: "/contacto",
    imageUrl: "",
    imageAlt: "",
    imagePosition: "right",
    items: [],
  };
}
