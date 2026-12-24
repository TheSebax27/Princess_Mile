-- Varias tablas y buckets de Storage quedaron con políticas de escritura
-- completamente públicas (sin exigir ni siquiera estar logueado) de cuando la
-- web solo tenía un código de acceso local, antes de que existiera Supabase
-- Auth real con roles (ver AuthContext.tsx). Ahora que sí hay auth real,
-- esto cierra la escritura (insert/update/delete) a solo admin/editor,
-- igual que ya exige la UI (`puedeEditar` en AuthContext). La lectura queda
-- pública en todos lados, sin cambios.
--
-- Antes de correr esto: confirmar con un select que todas las cuentas que
-- deben poder subir/borrar contenido sean 'admin' o 'editor' (no quedó
-- ninguna como 'visualizador' al momento de escribir esto).
--
-- Idempotente: se puede correr las veces que haga falta sin romper.

-- ========================================================================
-- Tablas: galeria y planes
-- ========================================================================

drop policy if exists "admin app anon" on galeria;
drop policy if exists "galeria eliminacion publica" on galeria;
drop policy if exists "galeria escritura publica" on galeria;
drop policy if exists "galeria actualizacion publica" on galeria;

drop policy if exists "galeria insertar admin editor" on galeria;
create policy "galeria insertar admin editor" on galeria
  for insert with check (
    exists (select 1 from usuarios u where u.auth_id = auth.uid() and u.rol in ('admin','editor'))
  );
drop policy if exists "galeria actualizar admin editor" on galeria;
create policy "galeria actualizar admin editor" on galeria
  for update using (
    exists (select 1 from usuarios u where u.auth_id = auth.uid() and u.rol in ('admin','editor'))
  );
drop policy if exists "galeria eliminar admin editor" on galeria;
create policy "galeria eliminar admin editor" on galeria
  for delete using (
    exists (select 1 from usuarios u where u.auth_id = auth.uid() and u.rol in ('admin','editor'))
  );

drop policy if exists "admin app anon" on planes;
drop policy if exists "planes eliminacion publica" on planes;
drop policy if exists "planes escritura publica" on planes;
drop policy if exists "planes actualizacion publica" on planes;

drop policy if exists "planes insertar admin editor" on planes;
create policy "planes insertar admin editor" on planes
  for insert with check (
    exists (select 1 from usuarios u where u.auth_id = auth.uid() and u.rol in ('admin','editor'))
  );
drop policy if exists "planes actualizar admin editor" on planes;
create policy "planes actualizar admin editor" on planes
  for update using (
    exists (select 1 from usuarios u where u.auth_id = auth.uid() and u.rol in ('admin','editor'))
  );
drop policy if exists "planes eliminar admin editor" on planes;
create policy "planes eliminar admin editor" on planes
  for delete using (
    exists (select 1 from usuarios u where u.auth_id = auth.uid() and u.rol in ('admin','editor'))
  );

-- ========================================================================
-- Storage: todos los buckets con escritura (lectura pública sin cambios)
-- ========================================================================

-- audios-files
drop policy if exists "audios eliminacion publica" on storage.objects;
drop policy if exists "audios subida publica" on storage.objects;
drop policy if exists "audios-files insertar admin editor" on storage.objects;
create policy "audios-files insertar admin editor" on storage.objects
  for insert with check (bucket_id = 'audios-files' and
    exists (select 1 from public.usuarios u where u.auth_id = auth.uid() and u.rol in ('admin','editor')));
drop policy if exists "audios-files eliminar admin editor" on storage.objects;
create policy "audios-files eliminar admin editor" on storage.objects
  for delete using (bucket_id = 'audios-files' and
    exists (select 1 from public.usuarios u where u.auth_id = auth.uid() and u.rol in ('admin','editor')));

-- galeria-fotos
drop policy if exists "galeria fotos actualizacion publica" on storage.objects;
drop policy if exists "galeria fotos eliminacion publica" on storage.objects;
drop policy if exists "galeria fotos escritura publica" on storage.objects;
drop policy if exists "galeria-fotos insertar admin editor" on storage.objects;
create policy "galeria-fotos insertar admin editor" on storage.objects
  for insert with check (bucket_id = 'galeria-fotos' and
    exists (select 1 from public.usuarios u where u.auth_id = auth.uid() and u.rol in ('admin','editor')));
drop policy if exists "galeria-fotos actualizar admin editor" on storage.objects;
create policy "galeria-fotos actualizar admin editor" on storage.objects
  for update using (bucket_id = 'galeria-fotos' and
    exists (select 1 from public.usuarios u where u.auth_id = auth.uid() and u.rol in ('admin','editor')));
drop policy if exists "galeria-fotos eliminar admin editor" on storage.objects;
create policy "galeria-fotos eliminar admin editor" on storage.objects
  for delete using (bucket_id = 'galeria-fotos' and
    exists (select 1 from public.usuarios u where u.auth_id = auth.uid() and u.rol in ('admin','editor')));

-- planes-fotos
drop policy if exists "planes fotos actualizacion publica" on storage.objects;
drop policy if exists "planes fotos eliminacion publica" on storage.objects;
drop policy if exists "planes fotos escritura publica" on storage.objects;
drop policy if exists "planes-fotos insertar admin editor" on storage.objects;
create policy "planes-fotos insertar admin editor" on storage.objects
  for insert with check (bucket_id = 'planes-fotos' and
    exists (select 1 from public.usuarios u where u.auth_id = auth.uid() and u.rol in ('admin','editor')));
drop policy if exists "planes-fotos actualizar admin editor" on storage.objects;
create policy "planes-fotos actualizar admin editor" on storage.objects
  for update using (bucket_id = 'planes-fotos' and
    exists (select 1 from public.usuarios u where u.auth_id = auth.uid() and u.rol in ('admin','editor')));
drop policy if exists "planes-fotos eliminar admin editor" on storage.objects;
create policy "planes-fotos eliminar admin editor" on storage.objects
  for delete using (bucket_id = 'planes-fotos' and
    exists (select 1 from public.usuarios u where u.auth_id = auth.uid() and u.rol in ('admin','editor')));

-- mundo-fotos
drop policy if exists "borrado autenticado mundo-fotos" on storage.objects;
drop policy if exists "subida autenticada mundo-fotos" on storage.objects;
drop policy if exists "mundo-fotos insertar admin editor" on storage.objects;
create policy "mundo-fotos insertar admin editor" on storage.objects
  for insert with check (bucket_id = 'mundo-fotos' and
    exists (select 1 from public.usuarios u where u.auth_id = auth.uid() and u.rol in ('admin','editor')));
drop policy if exists "mundo-fotos eliminar admin editor" on storage.objects;
create policy "mundo-fotos eliminar admin editor" on storage.objects
  for delete using (bucket_id = 'mundo-fotos' and
    exists (select 1 from public.usuarios u where u.auth_id = auth.uid() and u.rol in ('admin','editor')));

-- recuerda-fotos
drop policy if exists "borrado autenticado recuerda-fotos" on storage.objects;
drop policy if exists "subida autenticada recuerda-fotos" on storage.objects;
drop policy if exists "recuerda-fotos insertar admin editor" on storage.objects;
create policy "recuerda-fotos insertar admin editor" on storage.objects
  for insert with check (bucket_id = 'recuerda-fotos' and
    exists (select 1 from public.usuarios u where u.auth_id = auth.uid() and u.rol in ('admin','editor')));
drop policy if exists "recuerda-fotos eliminar admin editor" on storage.objects;
create policy "recuerda-fotos eliminar admin editor" on storage.objects
  for delete using (bucket_id = 'recuerda-fotos' and
    exists (select 1 from public.usuarios u where u.auth_id = auth.uid() and u.rol in ('admin','editor')));

-- companeros-fotos
drop policy if exists "companeros fotos delete" on storage.objects;
drop policy if exists "companeros fotos write" on storage.objects;
drop policy if exists "companeros-fotos insertar admin editor" on storage.objects;
create policy "companeros-fotos insertar admin editor" on storage.objects
  for insert with check (bucket_id = 'companeros-fotos' and
    exists (select 1 from public.usuarios u where u.auth_id = auth.uid() and u.rol in ('admin','editor')));
drop policy if exists "companeros-fotos eliminar admin editor" on storage.objects;
create policy "companeros-fotos eliminar admin editor" on storage.objects
  for delete using (bucket_id = 'companeros-fotos' and
    exists (select 1 from public.usuarios u where u.auth_id = auth.uid() and u.rol in ('admin','editor')));

-- pelis-posters
drop policy if exists "pelis posters delete" on storage.objects;
drop policy if exists "pelis posters write" on storage.objects;
drop policy if exists "pelis-posters insertar admin editor" on storage.objects;
create policy "pelis-posters insertar admin editor" on storage.objects
  for insert with check (bucket_id = 'pelis-posters' and
    exists (select 1 from public.usuarios u where u.auth_id = auth.uid() and u.rol in ('admin','editor')));
drop policy if exists "pelis-posters eliminar admin editor" on storage.objects;
create policy "pelis-posters eliminar admin editor" on storage.objects
  for delete using (bucket_id = 'pelis-posters' and
    exists (select 1 from public.usuarios u where u.auth_id = auth.uid() and u.rol in ('admin','editor')));

-- voces-audios
drop policy if exists "voces audios delete" on storage.objects;
drop policy if exists "voces audios write" on storage.objects;
drop policy if exists "voces-audios insertar admin editor" on storage.objects;
create policy "voces-audios insertar admin editor" on storage.objects
  for insert with check (bucket_id = 'voces-audios' and
    exists (select 1 from public.usuarios u where u.auth_id = auth.uid() and u.rol in ('admin','editor')));
drop policy if exists "voces-audios eliminar admin editor" on storage.objects;
create policy "voces-audios eliminar admin editor" on storage.objects
  for delete using (bucket_id = 'voces-audios' and
    exists (select 1 from public.usuarios u where u.auth_id = auth.uid() and u.rol in ('admin','editor')));
