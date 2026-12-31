-- Cupones y reclamos. Pégalo completo en el SQL Editor de Supabase y dale Run.
-- Se puede correr más de una vez.

-- "es_emisor" marca tu cuenta: creas cupones y recibes los reclamos.
alter table usuarios add column if not exists es_emisor boolean not null default false;
update usuarios set es_emisor = true where nombre ilike 'sebasti%';

-- Nadie puede ponerse es_emisor al registrarse
drop policy if exists "usuarios alta propia como visualizador" on usuarios;
create policy "usuarios alta propia como visualizador" on usuarios
  for insert with check (auth.uid() = auth_id and rol = 'visualizador' and not es_emisor);

create table if not exists cupones (
  id uuid primary key default gen_random_uuid(),
  titulo text not null,
  descripcion text not null default '',
  vence date,
  canjeado_en timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists reclamos (
  id uuid primary key default gen_random_uuid(),
  auth_id uuid not null default auth.uid(),
  mensaje text not null,
  visto boolean not null default false,
  created_at timestamptz not null default now()
);

alter table cupones enable row level security;
alter table reclamos enable row level security;

-- Cupones: los ven ustedes dos, solo tú creas y borras, y se canjean una vez
drop policy if exists "cupones leer" on cupones;
create policy "cupones leer" on cupones for select using (
  exists (select 1 from usuarios u where u.auth_id = auth.uid() and u.rol in ('admin', 'editor'))
);

drop policy if exists "cupones crear" on cupones;
create policy "cupones crear" on cupones for insert with check (
  exists (select 1 from usuarios u where u.auth_id = auth.uid() and u.es_emisor)
);

drop policy if exists "cupones borrar" on cupones;
create policy "cupones borrar" on cupones for delete using (
  exists (select 1 from usuarios u where u.auth_id = auth.uid() and u.es_emisor)
);

drop policy if exists "cupones canjear" on cupones;
create policy "cupones canjear" on cupones for update
  using (
    canjeado_en is null
    and (vence is null or vence >= (now() at time zone 'America/Bogota')::date)
    and exists (select 1 from usuarios u where u.auth_id = auth.uid() and u.rol in ('admin', 'editor'))
  )
  with check (canjeado_en is not null);

-- Reclamos: ella los crea, solo tú los lees y marcas como vistos
drop policy if exists "reclamos crear" on reclamos;
create policy "reclamos crear" on reclamos for insert with check (
  auth_id = auth.uid()
  and exists (select 1 from usuarios u where u.auth_id = auth.uid() and u.rol in ('admin', 'editor'))
);

drop policy if exists "reclamos leer" on reclamos;
create policy "reclamos leer" on reclamos for select using (
  exists (select 1 from usuarios u where u.auth_id = auth.uid() and u.es_emisor)
);

drop policy if exists "reclamos marcar" on reclamos;
create policy "reclamos marcar" on reclamos for update using (
  exists (select 1 from usuarios u where u.auth_id = auth.uid() and u.es_emisor)
);

-- Cupones de arranque (solo si todavía no hay ninguno)
insert into cupones (titulo, descripcion)
select v.titulo, v.descripcion
from (values
  ('Una llamada larga', 'Sin afán y sin mirar el reloj.'),
  ('Una cita a tu elección', 'Tú escoges el lugar, yo digo que sí.'),
  ('Ganar una discusión', 'Aunque yo tenga la razón.'),
  ('Un masaje', 'Mínimo veinte minutos.'),
  ('Tu comida favorita', 'Invito yo.'),
  ('Noche de pelis', 'Tú escoges y no me puedo quejar.'),
  ('Un audio cantándote', 'Sin derecho a burlarte mucho.'),
  ('Un antojo a domicilio', 'Dime qué se te antoja y va en camino.'),
  ('Un día de respuesta rápida', 'Contesto antes de que alcances a reclamar.'),
  ('Un abrazo larguísimo', 'Hasta que tú decidas soltarme.')
) as v(titulo, descripcion)
where not exists (select 1 from cupones);

-- Revisa que tu cuenta salga con es_emisor = true y la de ella con false
select nombre, rol, es_emisor from usuarios order by nombre;
