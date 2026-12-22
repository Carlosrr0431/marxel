-- =============================================================================
-- MARXEN CMS — Contenido editable de la landing y páginas públicas
-- Ejecutar en: Supabase → SQL Editor → New query → Run
-- Es idempotente: puede ejecutarse varias veces sin borrar datos existentes.
-- =============================================================================

create extension if not exists "pgcrypto";

-- Garantiza que exista el trigger genérico set_updated_at()
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- Documento principal del CMS (borrador + publicado)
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

-- Historial de versiones / revisiones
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

create index if not exists landing_cms_revisions_cms_id_idx
  on public.landing_cms_revisions (cms_id, version desc);

-- Permisos y RLS (mismo patrón del proyecto: clave publishable + auth en Next.js)
alter table public.landing_cms enable row level security;
alter table public.landing_cms_revisions enable row level security;

drop policy if exists "landing_cms_all" on public.landing_cms;
create policy "landing_cms_all" on public.landing_cms
  for all to anon, authenticated
  using (true) with check (true);

drop policy if exists "landing_cms_revisions_all" on public.landing_cms_revisions;
create policy "landing_cms_revisions_all" on public.landing_cms_revisions
  for all to anon, authenticated
  using (true) with check (true);

grant select, insert, update, delete on table public.landing_cms
  to anon, authenticated, service_role;

grant select, insert, update, delete on table public.landing_cms_revisions
  to anon, authenticated, service_role;

-- Bucket público de medios para imágenes subidas desde el CMS
do $$
begin
  insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
  values (
    'cms-media',
    'cms-media',
    true,
    5242880,
    array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml', 'image/avif']
  )
  on conflict (id) do update set
    public = true,
    file_size_limit = 5242880;
exception when others then
  raise notice 'No se pudo configurar el bucket cms-media automáticamente: %', sqlerrm;
end $$;

do $$
begin
  drop policy if exists "cms_media_public_read" on storage.objects;
  create policy "cms_media_public_read" on storage.objects
    for select to public
    using (bucket_id = 'cms-media');

  drop policy if exists "cms_media_insert" on storage.objects;
  create policy "cms_media_insert" on storage.objects
    for insert to anon, authenticated, service_role
    with check (bucket_id = 'cms-media');

  drop policy if exists "cms_media_delete" on storage.objects;
  create policy "cms_media_delete" on storage.objects
    for delete to anon, authenticated, service_role
    using (bucket_id = 'cms-media');
exception when others then
  raise notice 'No se pudieron crear políticas de storage para cms-media: %', sqlerrm;
end $$;
