"use client";

import { useState } from "react";
import {
  createCmsId,
  type CmsCustomSection,
  type CmsFaqItem,
  type CmsSectionSurface,
} from "@/lib/cms/schema";
import {
  CollapsibleCard,
  ColorField,
  Field,
  IconPicker,
  ImagePickerField,
  SectionCard,
  StringListEditor,
  TextAreaField,
  ToggleSwitch,
} from "@/components/crm/cms/CmsPrimitives";
import {
  newCustomSectionTemplate,
  type PanelCommonProps,
} from "@/components/crm/cms/CmsCorePanels";

function moveArray<T>(arr: T[], from: number, to: number): T[] {
  if (to < 0 || to >= arr.length) return arr;
  const copy = [...arr];
  const [item] = copy.splice(from, 1);
  copy.splice(to, 0, item);
  return copy;
}

export function FaqsPanel({ content, onChange }: PanelCommonProps) {
  const [tab, setTab] = useState<"home" | "seguros" | "viajero" | "contacto" | "salud">("home");
  const [search, setSearch] = useState("");
  const f = content.faqs;
  const patch = (u: Partial<typeof f>) =>
    onChange({ ...content, faqs: { ...f, ...u } });

  const renderFlatList = (
    key: "home" | "seguros" | "viajero" | "contacto",
    title: string
  ) => {
    const items = f[key];
    const q = search.trim().toLowerCase();
    const visible = q
      ? items
          .map((item, idx) => ({ item, idx }))
          .filter(({ item }) => `${item.q} ${item.a}`.toLowerCase().includes(q))
      : items.map((item, idx) => ({ item, idx }));

    return (
      <SectionCard
        title={`${title} (${items.length})`}
        actions={
          <button
            type="button"
            className="cms-mini-btn cms-mini-btn--primary"
            onClick={() =>
              patch({
                [key]: [
                  { id: createCmsId("faq"), q: "Nueva pregunta", a: "Respuesta clara." },
                  ...items,
                ],
              })
            }
          >
            + Pregunta
          </button>
        }
      >
        <div className="space-y-2">
          {visible.map(({ item, idx }) => (
            <CollapsibleCard
              key={item.id}
              title={item.q || "Pregunta sin título"}
              subtitle={item.a}
              onMoveUp={idx > 0 ? () => patch({ [key]: moveArray(items, idx, idx - 1) }) : undefined}
              onMoveDown={idx < items.length - 1 ? () => patch({ [key]: moveArray(items, idx, idx + 1) }) : undefined}
              onDelete={() => patch({ [key]: items.filter((_, i) => i !== idx) })}
            >
              <Field
                label="Pregunta"
                value={item.q}
                onChange={(v) => {
                  const next = [...items];
                  next[idx] = { ...item, q: v };
                  patch({ [key]: next });
                }}
              />
              <TextAreaField
                label="Respuesta"
                value={item.a}
                rows={3}
                onChange={(v) => {
                  const next = [...items];
                  next[idx] = { ...item, a: v };
                  patch({ [key]: next });
                }}
              />
            </CollapsibleCard>
          ))}
        </div>
      </SectionCard>
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-1.5">
        {(
          [
            ["home", `Home (${f.home.length})`],
            ["seguros", `Seguros (${f.seguros.length})`],
            ["viajero", `Viajero (${f.viajero.length})`],
            ["contacto", `Contacto (${f.contacto.length})`],
            ["salud", `Salud (${f.salud.reduce((a, g) => a + g.items.length, 0)})`],
          ] as const
        ).map(([k, label]) => (
          <button
            key={k}
            type="button"
            onClick={() => setTab(k)}
            className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
              tab === k ? "bg-navy text-white" : "border border-line bg-white text-muted hover:text-navy"
            }`}
          >
            {label}
          </button>
        ))}
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Filtrar preguntas…"
          className="cms-input ml-auto !w-full !py-1.5 !text-xs sm:!w-48"
        />
      </div>

      {tab === "home" ? (
        <>
          <SectionCard title="Encabezado de Preguntas Frecuentes (Home)">
            <ToggleSwitch label="Mostrar sección en la Home" checked={f.homeEnabled} onChange={(v) => patch({ homeEnabled: v })} />
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Eyebrow" value={f.homeEyebrow} onChange={(v) => patch({ homeEyebrow: v })} />
              <Field label="Título" value={f.homeTitle} onChange={(v) => patch({ homeTitle: v })} />
            </div>
            <Field label="Descripción" value={f.homeDescription} onChange={(v) => patch({ homeDescription: v })} />
          </SectionCard>
          {renderFlatList("home", "Preguntas de la Home")}
        </>
      ) : null}

      {tab === "seguros" ? renderFlatList("seguros", "FAQ de Seguros") : null}
      {tab === "viajero" ? renderFlatList("viajero", "FAQ de Viajero") : null}
      {tab === "contacto" ? renderFlatList("contacto", "FAQ de Contacto") : null}

      {tab === "salud" ? (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              className="cms-mini-btn cms-mini-btn--primary"
              onClick={() =>
                patch({
                  salud: [
                    ...f.salud,
                    { id: createCmsId("faq-g"), titulo: "Nueva categoría", items: [] },
                  ],
                })
              }
            >
              + Categoría de Salud
            </button>
          </div>
          {f.salud.map((group, gi) => (
            <SectionCard
              key={group.id}
              title={group.titulo}
              actions={
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    className="cms-mini-btn cms-mini-btn--primary"
                    onClick={() => {
                      const next = [...f.salud];
                      next[gi] = {
                        ...group,
                        items: [
                          ...group.items,
                          { id: createCmsId("faq-s"), q: "Nueva pregunta", a: "" },
                        ],
                      };
                      patch({ salud: next });
                    }}
                  >
                    + Pregunta
                  </button>
                  <button
                    type="button"
                    className="cms-mini-btn !text-rose-600"
                    onClick={() => patch({ salud: f.salud.filter((_, i) => i !== gi) })}
                  >
                    Quitar grupo
                  </button>
                </div>
              }
            >
              <Field
                label="Nombre de la categoría"
                value={group.titulo}
                onChange={(v) => {
                  const next = [...f.salud];
                  next[gi] = { ...group, titulo: v };
                  patch({ salud: next });
                }}
              />
              <div className="space-y-2">
                {group.items.map((item, ii) => (
                  <CollapsibleCard
                    key={item.id}
                    title={item.q}
                    subtitle={item.a}
                    onDelete={() => {
                      const next = [...f.salud];
                      next[gi] = { ...group, items: group.items.filter((_, x) => x !== ii) };
                      patch({ salud: next });
                    }}
                  >
                    <Field
                      label="Pregunta"
                      value={item.q}
                      onChange={(v) => {
                        const next = [...f.salud];
                        const items = [...group.items];
                        items[ii] = { ...item, q: v };
                        next[gi] = { ...group, items };
                        patch({ salud: next });
                      }}
                    />
                    <TextAreaField
                      label="Respuesta"
                      value={item.a}
                      rows={3}
                      onChange={(v) => {
                        const next = [...f.salud];
                        const items = [...group.items];
                        items[ii] = { ...item, a: v };
                        next[gi] = { ...group, items };
                        patch({ salud: next });
                      }}
                    />
                  </CollapsibleCard>
                ))}
              </div>
            </SectionCard>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export function CustomSectionsPanel({
  content,
  onChange,
  onOpenMedia,
  onJumpSection,
}: PanelCommonProps) {
  function addBlock(type: CmsCustomSection["type"]) {
    const block = newCustomSectionTemplate(type);
    const nextCustom = [...content.customSections, block];
    const nextRefs = [...content.homeSections, { key: `custom:${block.id}`, enabled: true }];
    onChange({ ...content, customSections: nextCustom, homeSections: nextRefs });
  }

  function updateBlock(idx: number, patch: Partial<CmsCustomSection>) {
    const next = [...content.customSections];
    next[idx] = { ...next[idx], ...patch };
    onChange({ ...content, customSections: next });
  }

  function removeBlock(idx: number) {
    const target = content.customSections[idx];
    const key = `custom:${target.id}`;
    onChange({
      ...content,
      customSections: content.customSections.filter((_, i) => i !== idx),
      homeSections: content.homeSections.filter((ref) => ref.key !== key),
    });
  }

  function duplicateBlock(idx: number) {
    const src = content.customSections[idx];
    const copy: CmsCustomSection = {
      ...JSON.parse(JSON.stringify(src)),
      id: createCmsId("blk"),
      label: `${src.label} (copia)`,
    };
    onChange({
      ...content,
      customSections: [...content.customSections, copy],
      homeSections: [...content.homeSections, { key: `custom:${copy.id}`, enabled: true }],
    });
  }

  return (
    <div className="space-y-4">
      <SectionCard
        title="Constructor de bloques dinámicos"
        description="Creá nuevas secciones para tu landing (banners, KPIs, testimonios, texto + imagen o beneficios) y ubicalas donde quieras desde 'Orden de Secciones'."
        actions={
          <button
            type="button"
            className="cms-mini-btn"
            onClick={() => onJumpSection("homeSections")}
          >
            Reordenar en Home →
          </button>
        }
      >
        <div className="grid gap-2 sm:grid-cols-3 lg:grid-cols-5">
          {(
            [
              ["banner", "Banner CTA", "Llamado a la acción destacado"],
              ["stats", "Métricas / KPIs", "4 contadores de impacto"],
              ["testimonials", "Testimonios", "Reseñas con estrellas"],
              ["split", "Texto + Imagen", "Bloque editorial en 2 col."],
              ["features", "Beneficios", "Grilla con íconos"],
            ] as const
          ).map(([type, label, desc]) => (
            <button
              key={type}
              type="button"
              onClick={() => addBlock(type)}
              className="flex flex-col items-start rounded-2xl border border-line bg-[#fafafe] p-3 text-left transition hover:border-[var(--teal)] hover:bg-aqua/30"
            >
              <span className="text-xs font-bold text-navy">+ {label}</span>
              <span className="mt-1 text-[10px] leading-snug text-muted">{desc}</span>
            </button>
          ))}
        </div>
      </SectionCard>

      {content.customSections.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line bg-white px-6 py-10 text-center">
          <p className="font-display text-sm font-semibold text-navy">
            Todavía no agregaste bloques dinámicos
          </p>
          <p className="mt-1 text-xs text-muted">
            Usá los botones de arriba para sumar métricas, testimonios, banners o secciones con imagen a la Home.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {content.customSections.map((block, idx) => (
            <CollapsibleCard
              key={block.id}
              title={block.label || block.title}
              subtitle={block.title}
              badge={block.type}
              enabled={block.enabled}
              defaultOpen={idx === content.customSections.length - 1}
              onToggleEnabled={(enabled) => updateBlock(idx, { enabled })}
              onDuplicate={() => duplicateBlock(idx)}
              onDelete={() => removeBlock(idx)}
            >
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Nombre interno" value={block.label} onChange={(v) => updateBlock(idx, { label: v })} />
                <label className="block space-y-1.5">
                  <span className="block text-xs font-semibold text-navy">Fondo / Superficie</span>
                  <select
                    value={block.surface}
                    onChange={(e) => updateBlock(idx, { surface: e.target.value as CmsSectionSurface })}
                    className="cms-input"
                  >
                    <option value="cloud">Claro (Cloud)</option>
                    <option value="mist">Suave (Mist)</option>
                    <option value="atmosphere">Degradado atmósfera</option>
                    <option value="navy">Oscuro (Navy Gradient)</option>
                  </select>
                </label>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Eyebrow" value={block.eyebrow} onChange={(v) => updateBlock(idx, { eyebrow: v })} />
                <Field label="Título" value={block.title} onChange={(v) => updateBlock(idx, { title: v })} />
              </div>
              <TextAreaField label="Descripción" value={block.description} onChange={(v) => updateBlock(idx, { description: v })} rows={2} />
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Texto botón CTA (opcional)" value={block.ctaLabel} onChange={(v) => updateBlock(idx, { ctaLabel: v })} />
                <Field label="Enlace botón CTA" value={block.ctaHref} onChange={(v) => updateBlock(idx, { ctaHref: v })} />
              </div>

              {block.type === "split" ? (
                <div className="grid gap-3 sm:grid-cols-2">
                  <ImagePickerField
                    label="Imagen del bloque"
                    value={block.imageUrl}
                    onChange={(v) => updateBlock(idx, { imageUrl: v })}
                    onOpenLibrary={onOpenMedia}
                  />
                  <div className="space-y-3">
                    <Field label="Texto alternativo (alt)" value={block.imageAlt} onChange={(v) => updateBlock(idx, { imageAlt: v })} />
                    <label className="block space-y-1.5">
                      <span className="block text-xs font-semibold text-navy">Posición de imagen</span>
                      <select
                        value={block.imagePosition}
                        onChange={(e) =>
                          updateBlock(idx, {
                            imagePosition: e.target.value === "left" ? "left" : "right",
                          })
                        }
                        className="cms-input"
                      >
                        <option value="right">Derecha</option>
                        <option value="left">Izquierda</option>
                      </select>
                    </label>
                  </div>
                </div>
              ) : null}

              {block.type !== "banner" ? (
                <div className="space-y-2 border-t border-line/60 pt-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-navy">
                      Ítems del bloque ({block.items.length})
                    </span>
                    <button
                      type="button"
                      className="cms-mini-btn cms-mini-btn--primary"
                      onClick={() =>
                        updateBlock(idx, {
                          items: [
                            ...block.items,
                            {
                              id: createCmsId("ci"),
                              title: block.type === "testimonials" ? "" : "Nuevo ítem",
                              value: block.type === "stats" ? "+100" : block.type === "testimonials" ? "★★★★★" : "",
                              text: "Texto descriptivo.",
                              author: block.type === "testimonials" ? "Cliente" : "",
                              role: block.type === "testimonials" ? "Salta" : "",
                              icon: "star",
                            },
                          ],
                        })
                      }
                    >
                      + Ítem
                    </button>
                  </div>
                  {block.items.map((item, ii) => (
                    <div key={item.id} className="space-y-2 rounded-xl border border-line/80 bg-[#fafafe] p-3">
                      <div className="flex justify-between gap-2">
                        <span className="text-[11px] font-bold text-muted">Ítem {ii + 1}</span>
                        <button
                          type="button"
                          className="text-[11px] font-semibold text-rose-600 hover:underline"
                          onClick={() =>
                            updateBlock(idx, { items: block.items.filter((_, x) => x !== ii) })
                          }
                        >
                          Quitar
                        </button>
                      </div>
                      <div className="grid gap-2 sm:grid-cols-2">
                        {block.type === "stats" || block.type === "testimonials" ? (
                          <Field
                            label={block.type === "stats" ? "Valor / Número" : "Estrellas"}
                            value={item.value}
                            onChange={(v) => {
                              const items = [...block.items];
                              items[ii] = { ...item, value: v };
                              updateBlock(idx, { items });
                            }}
                          />
                        ) : null}
                        {block.type !== "testimonials" ? (
                          <Field
                            label="Título"
                            value={item.title}
                            onChange={(v) => {
                              const items = [...block.items];
                              items[ii] = { ...item, title: v };
                              updateBlock(idx, { items });
                            }}
                          />
                        ) : null}
                        {block.type === "testimonials" ? (
                          <>
                            <Field
                              label="Autor"
                              value={item.author}
                              onChange={(v) => {
                                const items = [...block.items];
                                items[ii] = { ...item, author: v };
                                updateBlock(idx, { items });
                              }}
                            />
                            <Field
                              label="Ciudad / Rol"
                              value={item.role}
                              onChange={(v) => {
                                const items = [...block.items];
                                items[ii] = { ...item, role: v };
                                updateBlock(idx, { items });
                              }}
                            />
                          </>
                        ) : null}
                      </div>
                      <TextAreaField
                        label={block.type === "testimonials" ? "Testimonio" : "Texto"}
                        value={item.text}
                        rows={2}
                        onChange={(v) => {
                          const items = [...block.items];
                          items[ii] = { ...item, text: v };
                          updateBlock(idx, { items });
                        }}
                      />
                      {block.type === "features" ? (
                        <IconPicker
                          value={item.icon}
                          onChange={(icon) => {
                            const items = [...block.items];
                            items[ii] = { ...item, icon };
                            updateBlock(idx, { items });
                          }}
                        />
                      ) : null}
                    </div>
                  ))}
                </div>
              ) : null}
            </CollapsibleCard>
          ))}
        </div>
      )}
    </div>
  );
}

export function PagesPanel({ content, onChange }: PanelCommonProps) {
  const [sub, setSub] = useState<"salud" | "viajero" | "contacto" | "quienes" | "seguros" | "productos" | "legal">("salud");
  const p = content.pages;
  const patchPages = (u: Partial<typeof p>) =>
    onChange({ ...content, pages: { ...p, ...u } });

  const renderProductEditor = (key: "auto" | "moto" | "hogar", label: string) => {
    const prod = p.productos[key];
    const patchProd = (u: Partial<typeof prod>) =>
      patchPages({ productos: { ...p.productos, [key]: { ...prod, ...u } } });

    return (
      <SectionCard key={key} title={`Landing: Seguro de ${label}`}>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Eyebrow" value={prod.eyebrow} onChange={(v) => patchProd({ eyebrow: v })} />
          <Field label="Título H1" value={prod.h1} onChange={(v) => patchProd({ h1: v })} />
        </div>
        <TextAreaField label="Bajada / Lede" value={prod.lede} onChange={(v) => patchProd({ lede: v })} rows={2} />
        <Field label="Título introducción" value={prod.introTitle} onChange={(v) => patchProd({ introTitle: v })} />
        <TextAreaField label="Texto introducción" value={prod.intro} onChange={(v) => patchProd({ intro: v })} rows={3} />
        <div className="space-y-2">
          <span className="block text-xs font-semibold text-navy">Tarjetas destacadas ({prod.points.length})</span>
          {prod.points.map((pt, i) => (
            <div key={pt.id} className="grid gap-2 rounded-xl border border-line/80 bg-[#fafafe] p-3">
              <Field
                label={`Punto ${i + 1} · Título`}
                value={pt.title}
                onChange={(v) => {
                  const next = [...prod.points];
                  next[i] = { ...pt, title: v };
                  patchProd({ points: next });
                }}
              />
              <TextAreaField
                label="Texto"
                value={pt.text}
                rows={2}
                onChange={(v) => {
                  const next = [...prod.points];
                  next[i] = { ...pt, text: v };
                  patchProd({ points: next });
                }}
              />
            </div>
          ))}
        </div>
        <FaqMiniEditor
          title={`FAQ de ${label}`}
          items={prod.faqs}
          onChange={(faqs) => patchProd({ faqs })}
        />
      </SectionCard>
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1.5">
        {(
          [
            ["salud", "Salud"],
            ["viajero", "Viajero"],
            ["contacto", "Contacto"],
            ["quienes", "Quiénes somos"],
            ["seguros", "Seguros"],
            ["productos", "Auto / Moto / Hogar"],
            ["legal", "Legal"],
          ] as const
        ).map(([k, label]) => (
          <button
            key={k}
            type="button"
            onClick={() => setSub(k)}
            className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
              sub === k ? "bg-navy text-white" : "border border-line bg-white text-muted hover:text-navy"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {sub === "salud" ? (
        <div className="space-y-4">
          <SectionCard title="Página /salud — Hero y Comparador">
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Hero eyebrow" value={p.salud.heroEyebrow} onChange={(v) => patchPages({ salud: { ...p.salud, heroEyebrow: v } })} />
              <Field label="Hero título" value={p.salud.heroTitle} onChange={(v) => patchPages({ salud: { ...p.salud, heroTitle: v } })} />
            </div>
            <TextAreaField label="Hero descripción" value={p.salud.heroDescription} onChange={(v) => patchPages({ salud: { ...p.salud, heroDescription: v } })} rows={2} />
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Botón CTA" value={p.salud.heroCtaLabel} onChange={(v) => patchPages({ salud: { ...p.salud, heroCtaLabel: v } })} />
              <Field label="Enlace CTA" value={p.salud.heroCtaHref} onChange={(v) => patchPages({ salud: { ...p.salud, heroCtaHref: v } })} />
              <Field label="Comparador eyebrow" value={p.salud.comparadorEyebrow} onChange={(v) => patchPages({ salud: { ...p.salud, comparadorEyebrow: v } })} />
              <Field label="Comparador título" value={p.salud.comparadorTitle} onChange={(v) => patchPages({ salud: { ...p.salud, comparadorTitle: v } })} />
            </div>
            <TextAreaField label="Comparador descripción" value={p.salud.comparadorDescription} onChange={(v) => patchPages({ salud: { ...p.salud, comparadorDescription: v } })} rows={2} />
          </SectionCard>
          <SectionCard title="Líneas comerciales (Inicial / Media / Premium)">
            {p.salud.planes.map((plan, i) => (
              <CollapsibleCard key={plan.id} title={`${plan.linea} — ${plan.planes}`} subtitle={plan.ideal}>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field
                    label="Línea"
                    value={plan.linea}
                    onChange={(v) => {
                      const next = [...p.salud.planes];
                      next[i] = { ...plan, linea: v };
                      patchPages({ salud: { ...p.salud, planes: next } });
                    }}
                  />
                  <Field
                    label="Planes"
                    value={plan.planes}
                    onChange={(v) => {
                      const next = [...p.salud.planes];
                      next[i] = { ...plan, planes: v };
                      patchPages({ salud: { ...p.salud, planes: next } });
                    }}
                  />
                </div>
                <Field
                  label="Ideal para"
                  value={plan.ideal}
                  onChange={(v) => {
                    const next = [...p.salud.planes];
                    next[i] = { ...plan, ideal: v };
                    patchPages({ salud: { ...p.salud, planes: next } });
                  }}
                />
                <StringListEditor
                  label="Puntos"
                  items={plan.puntos}
                  onChange={(puntos) => {
                    const next = [...p.salud.planes];
                    next[i] = { ...plan, puntos };
                    patchPages({ salud: { ...p.salud, planes: next } });
                  }}
                />
              </CollapsibleCard>
            ))}
          </SectionCard>
          <SectionCard title="Obra social y modalidades de ingreso">
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Eyebrow" value={p.salud.obraSocialEyebrow} onChange={(v) => patchPages({ salud: { ...p.salud, obraSocialEyebrow: v } })} />
              <Field label="Título" value={p.salud.obraSocialTitle} onChange={(v) => patchPages({ salud: { ...p.salud, obraSocialTitle: v } })} />
            </div>
            <TextAreaField label="Descripción" value={p.salud.obraSocialDescription} onChange={(v) => patchPages({ salud: { ...p.salud, obraSocialDescription: v } })} rows={2} />
            {p.salud.modalidades.map((m, i) => (
              <div key={m.id} className="space-y-2 rounded-xl border border-line/80 bg-[#fafafe] p-3">
                <Field
                  label="Título"
                  value={m.title}
                  onChange={(v) => {
                    const next = [...p.salud.modalidades];
                    next[i] = { ...m, title: v };
                    patchPages({ salud: { ...p.salud, modalidades: next } });
                  }}
                />
                <TextAreaField
                  label="Texto"
                  value={m.text}
                  rows={2}
                  onChange={(v) => {
                    const next = [...p.salud.modalidades];
                    next[i] = { ...m, text: v };
                    patchPages({ salud: { ...p.salud, modalidades: next } });
                  }}
                />
              </div>
            ))}
          </SectionCard>
        </div>
      ) : null}

      {sub === "viajero" ? (
        <div className="space-y-4">
          <SectionCard title="Página /viajero">
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Hero eyebrow" value={p.viajero.heroEyebrow} onChange={(v) => patchPages({ viajero: { ...p.viajero, heroEyebrow: v } })} />
              <Field label="Hero título" value={p.viajero.heroTitle} onChange={(v) => patchPages({ viajero: { ...p.viajero, heroTitle: v } })} />
            </div>
            <TextAreaField label="Hero descripción" value={p.viajero.heroDescription} onChange={(v) => patchPages({ viajero: { ...p.viajero, heroDescription: v } })} rows={2} />
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Por qué importa — Título" value={p.viajero.whyTitle} onChange={(v) => patchPages({ viajero: { ...p.viajero, whyTitle: v } })} />
              <Field label="Panel oscuro — Título" value={p.viajero.panelTitle} onChange={(v) => patchPages({ viajero: { ...p.viajero, panelTitle: v } })} />
            </div>
            <TextAreaField label="Por qué importa — Descripción" value={p.viajero.whyDescription} onChange={(v) => patchPages({ viajero: { ...p.viajero, whyDescription: v } })} rows={2} />
            <TextAreaField label="Panel oscuro — Texto" value={p.viajero.panelText} onChange={(v) => patchPages({ viajero: { ...p.viajero, panelText: v } })} rows={2} />
            <StringListEditor label="Bullets" items={p.viajero.whyBullets} onChange={(whyBullets) => patchPages({ viajero: { ...p.viajero, whyBullets } })} />
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="CTA final — Título" value={p.viajero.ctaTitle} onChange={(v) => patchPages({ viajero: { ...p.viajero, ctaTitle: v } })} />
              <Field label="CTA final — Botón" value={p.viajero.ctaLabel} onChange={(v) => patchPages({ viajero: { ...p.viajero, ctaLabel: v } })} />
            </div>
            <Field label="CTA final — Texto" value={p.viajero.ctaText} onChange={(v) => patchPages({ viajero: { ...p.viajero, ctaText: v } })} />
          </SectionCard>
          <SectionCard title="Partners de asistencia al viajero">
            {p.viajero.partners.map((pt, i) => (
              <div key={pt.id} className="space-y-2 rounded-xl border border-line/80 bg-[#fafafe] p-3">
                <div className="grid gap-2 sm:grid-cols-2">
                  <Field
                    label="Nombre"
                    value={pt.name}
                    onChange={(v) => {
                      const next = [...p.viajero.partners];
                      next[i] = { ...pt, name: v };
                      patchPages({ viajero: { ...p.viajero, partners: next } });
                    }}
                  />
                  <Field
                    label="Etiqueta"
                    value={pt.tag}
                    onChange={(v) => {
                      const next = [...p.viajero.partners];
                      next[i] = { ...pt, tag: v };
                      patchPages({ viajero: { ...p.viajero, partners: next } });
                    }}
                  />
                </div>
                <TextAreaField
                  label="Descripción"
                  value={pt.text}
                  rows={2}
                  onChange={(v) => {
                    const next = [...p.viajero.partners];
                    next[i] = { ...pt, text: v };
                    patchPages({ viajero: { ...p.viajero, partners: next } });
                  }}
                />
              </div>
            ))}
          </SectionCard>
        </div>
      ) : null}

      {sub === "contacto" ? (
        <SectionCard title="Página /contacto">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Eyebrow" value={p.contacto.eyebrow} onChange={(v) => patchPages({ contacto: { ...p.contacto, eyebrow: v } })} />
            <Field label="Título" value={p.contacto.title} onChange={(v) => patchPages({ contacto: { ...p.contacto, title: v } })} />
          </div>
          <TextAreaField label="Descripción" value={p.contacto.description} onChange={(v) => patchPages({ contacto: { ...p.contacto, description: v } })} rows={2} />
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Form kicker" value={p.contacto.formKicker} onChange={(v) => patchPages({ contacto: { ...p.contacto, formKicker: v } })} />
            <Field label="Form título" value={p.contacto.formTitle} onChange={(v) => patchPages({ contacto: { ...p.contacto, formTitle: v } })} />
            <Field label="Form botón" value={p.contacto.formButton} onChange={(v) => patchPages({ contacto: { ...p.contacto, formButton: v } })} />
            <Field label="Botón inferior" value={p.contacto.ctaLabel} onChange={(v) => patchPages({ contacto: { ...p.contacto, ctaLabel: v } })} />
          </div>
          <Field label="Form descripción" value={p.contacto.formDescription} onChange={(v) => patchPages({ contacto: { ...p.contacto, formDescription: v } })} />
        </SectionCard>
      ) : null}

      {sub === "quienes" ? (
        <SectionCard title="Página /quienes-somos">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Eyebrow" value={p.quienesSomos.eyebrow} onChange={(v) => patchPages({ quienesSomos: { ...p.quienesSomos, eyebrow: v } })} />
            <Field label="Etiqueta zona" value={p.quienesSomos.zonaLabel} onChange={(v) => patchPages({ quienesSomos: { ...p.quienesSomos, zonaLabel: v } })} />
            <Field label="Valor zona" value={p.quienesSomos.zonaValue} onChange={(v) => patchPages({ quienesSomos: { ...p.quienesSomos, zonaValue: v } })} />
            <Field label="Botón primario" value={p.quienesSomos.ctaPrimaryLabel} onChange={(v) => patchPages({ quienesSomos: { ...p.quienesSomos, ctaPrimaryLabel: v } })} />
            <Field label="Botón WhatsApp" value={p.quienesSomos.ctaWhatsappLabel} onChange={(v) => patchPages({ quienesSomos: { ...p.quienesSomos, ctaWhatsappLabel: v } })} />
            <Field label="Botón cotizar" value={p.quienesSomos.ctaQuoteLabel} onChange={(v) => patchPages({ quienesSomos: { ...p.quienesSomos, ctaQuoteLabel: v } })} />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Compañías eyebrow" value={p.quienesSomos.companiesEyebrow} onChange={(v) => patchPages({ quienesSomos: { ...p.quienesSomos, companiesEyebrow: v } })} />
            <Field label="Compañías título" value={p.quienesSomos.companiesTitle} onChange={(v) => patchPages({ quienesSomos: { ...p.quienesSomos, companiesTitle: v } })} />
          </div>
          <Field label="Compañías descripción" value={p.quienesSomos.companiesDescription} onChange={(v) => patchPages({ quienesSomos: { ...p.quienesSomos, companiesDescription: v } })} />
        </SectionCard>
      ) : null}

      {sub === "seguros" ? (
        <SectionCard title="Página /seguros">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Hero eyebrow" value={p.segurosPage.heroEyebrow} onChange={(v) => patchPages({ segurosPage: { ...p.segurosPage, heroEyebrow: v } })} />
            <Field label="Hero título" value={p.segurosPage.heroTitle} onChange={(v) => patchPages({ segurosPage: { ...p.segurosPage, heroTitle: v } })} />
          </div>
          <TextAreaField label="Hero descripción" value={p.segurosPage.heroDescription} onChange={(v) => patchPages({ segurosPage: { ...p.segurosPage, heroDescription: v } })} rows={2} />
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Otras coberturas eyebrow" value={p.segurosPage.extraEyebrow} onChange={(v) => patchPages({ segurosPage: { ...p.segurosPage, extraEyebrow: v } })} />
            <Field label="Otras coberturas título" value={p.segurosPage.extraTitle} onChange={(v) => patchPages({ segurosPage: { ...p.segurosPage, extraTitle: v } })} />
          </div>
          <TextAreaField label="Otras coberturas desc." value={p.segurosPage.extraDescription} onChange={(v) => patchPages({ segurosPage: { ...p.segurosPage, extraDescription: v } })} rows={2} />
          <Field label="Título FAQ" value={p.segurosPage.faqTitle} onChange={(v) => patchPages({ segurosPage: { ...p.segurosPage, faqTitle: v } })} />
        </SectionCard>
      ) : null}

      {sub === "productos" ? (
        <div className="space-y-4">
          {renderProductEditor("auto", "Auto")}
          {renderProductEditor("moto", "Moto")}
          {renderProductEditor("hogar", "Hogar")}
        </div>
      ) : null}

      {sub === "legal" ? (
        <SectionCard title="Páginas legales y nota PAS">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Título Privacidad" value={p.legal.privacidadTitle} onChange={(v) => patchPages({ legal: { ...p.legal, privacidadTitle: v } })} />
            <Field label="Vigencia Privacidad" value={p.legal.privacidadVigente} onChange={(v) => patchPages({ legal: { ...p.legal, privacidadVigente: v } })} />
          </div>
          <TextAreaField label="Introducción Privacidad" value={p.legal.privacidadIntro} onChange={(v) => patchPages({ legal: { ...p.legal, privacidadIntro: v } })} rows={2} />
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Título Términos" value={p.legal.terminosTitle} onChange={(v) => patchPages({ legal: { ...p.legal, terminosTitle: v } })} />
            <Field label="Vigencia Términos" value={p.legal.terminosVigente} onChange={(v) => patchPages({ legal: { ...p.legal, terminosVigente: v } })} />
          </div>
          <TextAreaField label="Introducción Términos" value={p.legal.terminosIntro} onChange={(v) => patchPages({ legal: { ...p.legal, terminosIntro: v } })} rows={2} />
          <TextAreaField label="Nota legal PAS (al pie de cotizadores)" value={p.legal.pasLegalNote} onChange={(v) => patchPages({ legal: { ...p.legal, pasLegalNote: v } })} rows={3} />
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Etiqueta SSN" value={p.legal.ssnLabel} onChange={(v) => patchPages({ legal: { ...p.legal, ssnLabel: v } })} />
            <Field label="URL SSN" value={p.legal.ssnUrl} onChange={(v) => patchPages({ legal: { ...p.legal, ssnUrl: v } })} />
          </div>
        </SectionCard>
      ) : null}
    </div>
  );
}

function FaqMiniEditor({
  title,
  items,
  onChange,
}: {
  title: string;
  items: CmsFaqItem[];
  onChange: (next: CmsFaqItem[]) => void;
}) {
  return (
    <div className="space-y-2 border-t border-line/60 pt-3">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-navy">{title} ({items.length})</span>
        <button
          type="button"
          className="cms-mini-btn cms-mini-btn--primary"
          onClick={() => onChange([...items, { id: createCmsId("pfaq"), q: "Nueva pregunta", a: "" }])}
        >
          + FAQ
        </button>
      </div>
      {items.map((faq, i) => (
        <CollapsibleCard
          key={faq.id}
          title={faq.q}
          onDelete={() => onChange(items.filter((_, x) => x !== i))}
        >
          <Field
            label="Pregunta"
            value={faq.q}
            onChange={(v) => {
              const next = [...items];
              next[i] = { ...faq, q: v };
              onChange(next);
            }}
          />
          <TextAreaField
            label="Respuesta"
            value={faq.a}
            rows={2}
            onChange={(v) => {
              const next = [...items];
              next[i] = { ...faq, a: v };
              onChange(next);
            }}
          />
        </CollapsibleCard>
      ))}
    </div>
  );
}

export function SeoPanel({ content, onChange, onOpenMedia }: PanelCommonProps) {
  const s = content.seo;
  const patch = (u: Partial<typeof s>) =>
    onChange({ ...content, seo: { ...s, ...u } });

  return (
    <div className="space-y-4">
      <SectionCard
        title="Simulador Google (SERP) en vivo"
        description="Así se verá tu landing en los resultados de búsqueda."
      >
        <div className="rounded-2xl border border-line/80 bg-white p-4 shadow-xs">
          <div className="flex items-center gap-2 text-xs text-slate-600">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-mist text-[10px] font-bold text-navy">
              M
            </span>
            <div>
              <p className="font-medium text-slate-800">{content.site.name}</p>
              <p className="text-[11px] text-slate-500">https://www.marxen.com.ar</p>
            </div>
          </div>
          <p className="mt-2 truncate text-lg font-medium text-[#1a0dab]">
            {s.homeTitle || "Título de la página"}
          </p>
          <p className="mt-1 line-clamp-2 text-[13px] leading-snug text-[#4d5156]">
            {s.homeDescription || "Descripción meta de la página principal."}
          </p>
        </div>

        <div className="mt-3 rounded-2xl border border-line/80 bg-[#f6f7fb] p-3">
          <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-muted">
            Vista previa al compartir (WhatsApp / Redes)
          </p>
          <div className="flex flex-col overflow-hidden rounded-xl border border-line bg-white sm:flex-row">
            {s.ogImageUrl ? (
              <div className="flex h-28 w-full shrink-0 items-center justify-center bg-navy/10 sm:w-44">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={s.ogImageUrl}
                  alt="OG preview"
                  className="h-full w-full object-cover"
                />
              </div>
            ) : null}
            <div className="min-w-0 p-3">
              <p className="text-[10px] font-semibold uppercase text-muted">marxen.com.ar</p>
              <p className="mt-0.5 truncate text-sm font-bold text-navy">
                {s.shareTitle || s.homeTitle}
              </p>
              <p className="mt-1 line-clamp-2 text-xs text-muted">
                {s.shareDescription || s.homeDescription}
              </p>
            </div>
          </div>
        </div>
      </SectionCard>

      <SectionCard title="Metadatos SEO de la Home">
        <Field
          label="Meta Title"
          value={s.homeTitle}
          onChange={(v) => patch({ homeTitle: v })}
          counter={{ ideal: 55, max: 65 }}
        />
        <TextAreaField
          label="Meta Description"
          value={s.homeDescription}
          onChange={(v) => patch({ homeDescription: v })}
          rows={3}
          counter={{ ideal: 145, max: 160 }}
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <Field
            label="Título para compartir (OG)"
            value={s.shareTitle}
            onChange={(v) => patch({ shareTitle: v })}
          />
          <ColorField
            label="Theme Color (navegador móvil)"
            value={s.themeColor}
            defaultValue="#352872"
            onChange={(v) => patch({ themeColor: v })}
          />
        </div>
        <TextAreaField
          label="Descripción para compartir (OG)"
          value={s.shareDescription}
          onChange={(v) => patch({ shareDescription: v })}
          rows={2}
        />
        <ImagePickerField
          label="Imagen OpenGraph (1200×630 recomendado)"
          value={s.ogImageUrl}
          onChange={(v) => patch({ ogImageUrl: v })}
          onOpenLibrary={onOpenMedia}
          hint="Por defecto /opengraph-image genera la tarjeta dinámica de MARXEN."
        />
        <StringListEditor
          label="Palabras clave SEO"
          items={s.homeKeywords}
          onChange={(homeKeywords) => patch({ homeKeywords })}
          placeholder="Ej: seguro de auto Salta"
        />
      </SectionCard>
    </div>
  );
}
