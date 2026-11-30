-- =====================================================================
-- princesa-Mile — Nuevas secciones: Nuestro Mundo, Libro de Deseos,
-- Me Recuerda a Ella.
-- Pégalo completo en el SQL Editor de Supabase y dale Run.
-- =====================================================================

-- ==================== Nuestro Mundo (lugares visitados) ====================

create table if not exists nuestro_mundo (
  id uuid primary key default gen_random_uuid(),
  titulo text not null,
  descripcion text,
  foto_url text,
  fecha text,
  ubicacion text,
  orden int default 0,
  created_at timestamptz default now()
);

alter table nuestro_mundo enable row level security;
create policy "lectura publica nuestro_mundo" on nuestro_mundo for select using (true);
create policy "escritura autenticada nuestro_mundo" on nuestro_mundo for insert with check (auth.role() = 'authenticated');
create policy "edicion autenticada nuestro_mundo" on nuestro_mundo for update using (auth.role() = 'authenticated');
create policy "borrado autenticado nuestro_mundo" on nuestro_mundo for delete using (auth.role() = 'authenticated');

-- Bucket para fotos de lugares
insert into storage.buckets (id, name, public) values ('mundo-fotos', 'mundo-fotos', true)
on conflict (id) do nothing;

create policy "lectura publica mundo-fotos" on storage.objects for select using (bucket_id = 'mundo-fotos');
create policy "subida autenticada mundo-fotos" on storage.objects for insert with check (bucket_id = 'mundo-fotos' and auth.role() = 'authenticated');
create policy "borrado autenticado mundo-fotos" on storage.objects for delete using (bucket_id = 'mundo-fotos' and auth.role() = 'authenticated');

-- ==================== Libro de Deseos ====================

create table if not exists deseos (
  id uuid primary key default gen_random_uuid(),
  texto text not null,
  cumplido boolean default false,
  orden int default 0,
  created_at timestamptz default now()
);

alter table deseos enable row level security;
create policy "lectura publica deseos" on deseos for select using (true);
create policy "escritura autenticada deseos" on deseos for insert with check (auth.role() = 'authenticated');
create policy "edicion autenticada deseos" on deseos for update using (auth.role() = 'authenticated');
create policy "borrado autenticado deseos" on deseos for delete using (auth.role() = 'authenticated');

-- ==================== Me Recuerda a Ella ====================

create table if not exists recuerda_a_ella (
  id uuid primary key default gen_random_uuid(),
  foto_url text not null,
  texto text,
  orden int default 0,
  created_at timestamptz default now()
);

alter table recuerda_a_ella enable row level security;
create policy "lectura publica recuerda_a_ella" on recuerda_a_ella for select using (true);
create policy "escritura autenticada recuerda_a_ella" on recuerda_a_ella for insert with check (auth.role() = 'authenticated');
create policy "edicion autenticada recuerda_a_ella" on recuerda_a_ella for update using (auth.role() = 'authenticated');
create policy "borrado autenticado recuerda_a_ella" on recuerda_a_ella for delete using (auth.role() = 'authenticated');

-- Bucket para fotos de "me recuerda a ella"
insert into storage.buckets (id, name, public) values ('recuerda-fotos', 'recuerda-fotos', true)
on conflict (id) do nothing;

create policy "lectura publica recuerda-fotos" on storage.objects for select using (bucket_id = 'recuerda-fotos');
create policy "subida autenticada recuerda-fotos" on storage.objects for insert with check (bucket_id = 'recuerda-fotos' and auth.role() = 'authenticated');
create policy "borrado autenticado recuerda-fotos" on storage.objects for delete using (bucket_id = 'recuerda-fotos' and auth.role() = 'authenticated');

-- ==================== Compañeros (mascotas) ====================

create table if not exists companeros (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  foto_url text not null,
  orden int default 0,
  created_at timestamptz default now()
);

alter table companeros enable row level security;
create policy "lectura publica companeros" on companeros for select using (true);
create policy "escritura autenticada companeros" on companeros for insert with check (auth.role() = 'authenticated');
create policy "edicion autenticada companeros" on companeros for update using (auth.role() = 'authenticated');
create policy "borrado autenticado companeros" on companeros for delete using (auth.role() = 'authenticated');

insert into storage.buckets (id, name, public) values ('companeros-fotos', 'companeros-fotos', true)
on conflict (id) do nothing;

create policy "lectura publica companeros-fotos" on storage.objects for select using (bucket_id = 'companeros-fotos');
create policy "subida autenticada companeros-fotos" on storage.objects for insert with check (bucket_id = 'companeros-fotos' and auth.role() = 'authenticated');
create policy "borrado autenticado companeros-fotos" on storage.objects for delete using (bucket_id = 'companeros-fotos' and auth.role() = 'authenticated');
