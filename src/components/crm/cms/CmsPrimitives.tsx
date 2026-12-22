"use client";

import { useState } from "react";
import { Icon } from "@/components/Icon";
import {
  CMS_ICON_OPTIONS,
  createCmsId,
  type CmsIconName,
  type CmsLinkItem,
} from "@/lib/cms/schema";

export function SectionCard({
  title,
  description,
  actions,
  children,
}: {
  title: string;
  description?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="cms-card">
      <div className="cms-card__head">
        <div className="min-w-0">
          <h3 className="font-display text-base font-semibold text-navy">{title}</h3>
          {description ? <p className="mt-0.5 text-xs text-muted">{description}</p> : null}
        </div>
        {actions ? <div className="flex shrink-0 items-center gap-2">{actions}</div> : null}
      </div>
      <div className="cms-card__body">{children}</div>
    </div>
  );
}

export function Field({
  label,
  value,
  onChange,
  placeholder,
  hint,
  type = "text",
  maxLength,
  counter,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  hint?: string;
  type?: "text" | "email" | "url" | "tel";
  maxLength?: number;
  counter?: { ideal: number; max: number };
}) {
  const len = value.length;
  const countTone = counter
    ? len > counter.max
      ? "text-rose-600"
      : len >= counter.ideal * 0.7 && len <= counter.max
        ? "text-emerald-600"
        : "text-amber-600"
    : "text-muted";

  return (
    <label className="block space-y-1.5">
      <span className="flex items-center justify-between gap-2 text-xs font-semibold text-navy">
        <span>{label}</span>
        {counter ? (
          <span className={`font-mono text-[10px] font-semibold ${countTone}`}>
            {len}/{counter.max}
          </span>
        ) : null}
      </span>
      <input
        type={type}
        value={value}
        maxLength={maxLength}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="cms-input"
      />
      {hint ? <span className="block text-[11px] leading-snug text-muted">{hint}</span> : null}
    </label>
  );
}

export function TextAreaField({
  label,
  value,
  onChange,
  placeholder,
  hint,
  rows = 3,
  counter,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  hint?: string;
  rows?: number;
  counter?: { ideal: number; max: number };
}) {
  const len = value.length;
  const countTone = counter
    ? len > counter.max
      ? "text-rose-600"
      : len >= counter.ideal * 0.65 && len <= counter.max
        ? "text-emerald-600"
        : "text-amber-600"
    : "text-muted";

  return (
    <label className="block space-y-1.5">
      <span className="flex items-center justify-between gap-2 text-xs font-semibold text-navy">
        <span>{label}</span>
        {counter ? (
          <span className={`font-mono text-[10px] font-semibold ${countTone}`}>
            {len}/{counter.max}
          </span>
        ) : null}
      </span>
      <textarea
        rows={rows}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="cms-input cms-textarea"
      />
      {hint ? <span className="block text-[11px] leading-snug text-muted">{hint}</span> : null}
    </label>
  );
}

export function ToggleSwitch({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between gap-3 rounded-xl border border-line/80 bg-[#f9f9fd] px-3.5 py-2.5 text-left transition hover:border-navy/25"
    >
      <span className="min-w-0">
        <span className="block text-xs font-semibold text-navy">{label}</span>
        {description ? <span className="block text-[11px] text-muted">{description}</span> : null}
      </span>
      <span
        className={`relative inline-flex h-5 w-9 shrink-0 rounded-full transition-colors ${
          checked ? "bg-[var(--teal)]" : "bg-slate-300"
        }`}
      >
        <span
          className={`inline-block h-4 w-4 translate-y-0.5 rounded-full bg-white shadow transition-transform ${
            checked ? "translate-x-4" : "translate-x-0.5"
          }`}
        />
      </span>
    </button>
  );
}

export function ColorField({
  label,
  value,
  onChange,
  defaultValue,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  defaultValue?: string;
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-navy">{label}</span>
        {defaultValue && value.toLowerCase() !== defaultValue.toLowerCase() ? (
          <button
            type="button"
            onClick={() => onChange(defaultValue)}
            className="text-[10px] font-semibold text-teal hover:underline"
          >
            Restablecer
          </button>
        ) : null}
      </div>
      <div className="flex items-center gap-2 rounded-xl border border-line bg-white p-1.5">
        <input
          type="color"
          value={/^#[0-9a-fA-F]{6}$/.test(value) ? value : "#352872"}
          onChange={(e) => onChange(e.target.value)}
          className="h-8 w-10 cursor-pointer rounded-lg border-0 bg-transparent p-0"
          aria-label={`Selector de color para ${label}`}
        />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full bg-transparent font-mono text-xs uppercase text-ink outline-none"
          placeholder="#352872"
        />
      </div>
    </div>
  );
}

export function IconPicker({
  label = "Ícono",
  value,
  onChange,
}: {
  label?: string;
  value: CmsIconName;
  onChange: (value: CmsIconName) => void;
}) {
  return (
    <div className="space-y-1.5">
      <span className="block text-xs font-semibold text-navy">{label}</span>
      <div className="grid grid-cols-6 gap-1.5 sm:grid-cols-11">
        {CMS_ICON_OPTIONS.map((opt) => {
          const active = value === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              title={opt.label}
              onClick={() => onChange(opt.value)}
              className={`flex h-9 items-center justify-center rounded-xl border transition ${
                active
                  ? "border-navy bg-navy text-white shadow-sm"
                  : "border-line bg-white text-muted hover:border-navy/40 hover:text-navy"
              }`}
            >
              <Icon name={opt.value} className="h-4 w-4" />
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function ImagePickerField({
  label,
  value,
  onChange,
  onOpenLibrary,
  hint,
  clearable = true,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  onOpenLibrary: (onSelect: (url: string) => void) => void;
  hint?: string;
  clearable?: boolean;
}) {
  return (
    <div className="space-y-1.5">
      <span className="block text-xs font-semibold text-navy">{label}</span>
      <div className="flex flex-col gap-2.5 rounded-xl border border-line/80 bg-[#f9f9fd] p-2.5 sm:flex-row sm:items-center">
        <div className="flex h-14 w-20 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-line bg-white">
          {value ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={value} alt="" className="h-full w-full object-contain p-1" />
          ) : (
            <span className="text-[10px] font-medium text-muted">Sin imagen</span>
          )}
        </div>
        <div className="min-w-0 flex-1 space-y-2">
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="/brand/... o https://..."
            className="cms-input !py-1.5 !text-xs"
          />
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => onOpenLibrary(onChange)}
              className="cms-mini-btn cms-mini-btn--primary"
            >
              Elegir / Subir imagen
            </button>
            {clearable && value ? (
              <button
                type="button"
                onClick={() => onChange("")}
                className="cms-mini-btn"
              >
                Quitar
              </button>
            ) : null}
          </div>
        </div>
      </div>
      {hint ? <span className="block text-[11px] text-muted">{hint}</span> : null}
    </div>
  );
}

export function StringListEditor({
  label,
  items,
  onChange,
  placeholder = "Agregar ítem…",
  addLabel = "Agregar",
  hint,
}: {
  label: string;
  items: string[];
  onChange: (items: string[]) => void;
  placeholder?: string;
  addLabel?: string;
  hint?: string;
}) {
  const [draft, setDraft] = useState("");

  function addItem() {
    const trimmed = draft.trim();
    if (!trimmed) return;
    onChange([...items, trimmed]);
    setDraft("");
  }

  return (
    <div className="space-y-2">
      <span className="block text-xs font-semibold text-navy">{label}</span>
      {items.length ? (
        <ul className="space-y-1.5">
          {items.map((item, idx) => (
            <li key={`${idx}-${item}`} className="flex items-center gap-1.5">
              <input
                type="text"
                value={item}
                onChange={(e) => {
                  const next = [...items];
                  next[idx] = e.target.value;
                  onChange(next);
                }}
                className="cms-input !py-1.5 !text-xs"
              />
              <button
                type="button"
                disabled={idx === 0}
                onClick={() => {
                  const next = [...items];
                  [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
                  onChange(next);
                }}
                className="cms-icon-mini"
                title="Subir"
              >
                ↑
              </button>
              <button
                type="button"
                disabled={idx === items.length - 1}
                onClick={() => {
                  const next = [...items];
                  [next[idx + 1], next[idx]] = [next[idx], next[idx + 1]];
                  onChange(next);
                }}
                className="cms-icon-mini"
                title="Bajar"
              >
                ↓
              </button>
              <button
                type="button"
                onClick={() => onChange(items.filter((_, i) => i !== idx))}
                className="cms-icon-mini cms-icon-mini--danger"
                title="Eliminar"
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      <div className="flex gap-2">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              addItem();
            }
          }}
          placeholder={placeholder}
          className="cms-input !py-1.5 !text-xs"
        />
        <button type="button" onClick={addItem} className="cms-mini-btn cms-mini-btn--primary shrink-0">
          + {addLabel}
        </button>
      </div>
      {hint ? <span className="block text-[11px] text-muted">{hint}</span> : null}
    </div>
  );
}

export function CollapsibleCard({
  title,
  subtitle,
  badge,
  enabled,
  onToggleEnabled,
  onMoveUp,
  onMoveDown,
  onDuplicate,
  onDelete,
  defaultOpen = false,
  children,
}: {
  title: string;
  subtitle?: string;
  badge?: string;
  enabled?: boolean;
  onToggleEnabled?: (next: boolean) => void;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
  onDuplicate?: () => void;
  onDelete?: () => void;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div
      className={`overflow-hidden rounded-2xl border bg-white transition ${
        enabled === false ? "border-dashed border-line opacity-70" : "border-line/90 shadow-xs"
      }`}
    >
      <div className="flex items-center gap-2 bg-[#fafafe] px-3 py-2.5">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
        >
          <span
            className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-white text-xs text-muted shadow-xs transition-transform ${
              open ? "rotate-90" : ""
            }`}
          >
            ▸
          </span>
          <span className="min-w-0 flex-1">
            <span className="flex items-center gap-2">
              <span className="truncate text-xs font-semibold text-navy">
                {title || "Sin título"}
              </span>
              {badge ? (
                <span className="rounded-full bg-mist px-2 py-0.5 text-[10px] font-bold text-navy">
                  {badge}
                </span>
              ) : null}
            </span>
            {subtitle ? (
              <span className="block truncate text-[11px] text-muted">{subtitle}</span>
            ) : null}
          </span>
        </button>

        <div className="flex shrink-0 items-center gap-1">
          {onToggleEnabled ? (
            <button
              type="button"
              onClick={() => onToggleEnabled(!(enabled !== false))}
              className={`cms-icon-mini ${enabled === false ? "" : "!border-teal/40 !text-teal"}`}
              title={enabled === false ? "Mostrar" : "Ocultar"}
            >
              {enabled === false ? "○" : "●"}
            </button>
          ) : null}
          {onMoveUp ? (
            <button type="button" onClick={onMoveUp} className="cms-icon-mini" title="Subir">
              ↑
            </button>
          ) : null}
          {onMoveDown ? (
            <button type="button" onClick={onMoveDown} className="cms-icon-mini" title="Bajar">
              ↓
            </button>
          ) : null}
          {onDuplicate ? (
            <button type="button" onClick={onDuplicate} className="cms-icon-mini" title="Duplicar">
              ⧉
            </button>
          ) : null}
          {onDelete ? (
            <button
              type="button"
              onClick={onDelete}
              className="cms-icon-mini cms-icon-mini--danger"
              title="Eliminar"
            >
              ×
            </button>
          ) : null}
        </div>
      </div>
      {open ? <div className="space-y-3 border-t border-line/70 p-3.5">{children}</div> : null}
    </div>
  );
}

export function LinkEditorList({
  title,
  description,
  links,
  onChange,
}: {
  title: string;
  description?: string;
  links: CmsLinkItem[];
  onChange: (next: CmsLinkItem[]) => void;
}) {
  function move(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= links.length) return;
    const copy = [...links];
    [copy[idx], copy[target]] = [copy[target], copy[idx]];
    onChange(copy);
  }

  return (
    <SectionCard
      title={title}
      description={description}
      actions={
        <button
          type="button"
          className="cms-mini-btn cms-mini-btn--primary"
          onClick={() =>
            onChange([
              ...links,
              { id: createCmsId("link"), label: "Nuevo enlace", href: "/", enabled: true },
            ])
          }
        >
          + Enlace
        </button>
      }
    >
      <div className="space-y-2">
        {links.map((link, idx) => (
          <div
            key={link.id}
            className={`grid grid-cols-1 gap-2 rounded-xl border p-2.5 sm:grid-cols-[1fr_1fr_auto] sm:items-center ${
              link.enabled === false ? "border-dashed border-line opacity-65" : "border-line/80 bg-[#fafafe]"
            }`}
          >
            <input
              type="text"
              value={link.label}
              placeholder="Texto del enlace"
              onChange={(e) => {
                const next = [...links];
                next[idx] = { ...link, label: e.target.value };
                onChange(next);
              }}
              className="cms-input !py-1.5 !text-xs"
            />
            <input
              type="text"
              value={link.href}
              placeholder="/ruta o https://..."
              onChange={(e) => {
                const next = [...links];
                next[idx] = { ...link, href: e.target.value };
                onChange(next);
              }}
              className="cms-input !py-1.5 !font-mono !text-xs"
            />
            <div className="flex items-center gap-1">
              <button
                type="button"
                className={`cms-icon-mini ${link.enabled === false ? "" : "!border-teal/40 !text-teal"}`}
                title={link.enabled === false ? "Mostrar" : "Ocultar"}
                onClick={() => {
                  const next = [...links];
                  next[idx] = { ...link, enabled: link.enabled === false };
                  onChange(next);
                }}
              >
                {link.enabled === false ? "○" : "●"}
              </button>
              <button
                type="button"
                className="cms-icon-mini"
                disabled={idx === 0}
                onClick={() => move(idx, -1)}
                title="Subir"
              >
                ↑
              </button>
              <button
                type="button"
                className="cms-icon-mini"
                disabled={idx === links.length - 1}
                onClick={() => move(idx, 1)}
                title="Bajar"
              >
                ↓
              </button>
              <button
                type="button"
                className="cms-icon-mini cms-icon-mini--danger"
                onClick={() => onChange(links.filter((_, i) => i !== idx))}
                title="Eliminar"
              >
                ×
              </button>
            </div>
          </div>
        ))}
      </div>
    </SectionCard>
  );
}
