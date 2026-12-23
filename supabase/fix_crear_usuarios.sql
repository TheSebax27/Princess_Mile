-- =====================================================================
-- Arregla la creación de usuarios desde Ajustes > "Usuarios y roles"
-- Pégalo completo en el SQL Editor de Supabase y dale Run.
--
-- Causa del error: useUsuarios.ts (crearUsuario) depende de dos cosas que
-- nunca se crearon en la base:
--   1. La función admin_confirm_user(user_id) — se llama desde el código
--      desde el commit "autenticacion" pero jamás se definió acá, así que
--      la llamada siempre fallaba con "function does not exist".
--   2. Una política RLS que permita a un admin insertar la fila de OTRA
--      persona en "usuarios" — la política original (agregar_auth_roles.sql)
--      solo deja insertar tu PROPIA fila con rol 'visualizador', así que el
--      INSERT del admin para la cuenta nueva también fallaba.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1) Función que confirma el correo de la cuenta nueva sin que la persona
--    tenga que hacer clic en ningún link (el admin la está dando de alta
--    a mano, normalmente con el correo de otra persona).
--    SECURITY DEFINER = corre con permisos para tocar auth.users, pero
--    primero valida que quien la llama sea admin.
-- ---------------------------------------------------------------------
create or replace function public.admin_confirm_user(user_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not exists (
    select 1 from public.usuarios u
    where u.auth_id = auth.uid() and u.rol = 'admin'
  ) then
    raise exception 'Solo un admin puede confirmar cuentas nuevas';
  end if;

  update auth.users
  set email_confirmed_at = coalesce(email_confirmed_at, now())
  where id = user_id;
end;
$$;

grant execute on function public.admin_confirm_user(uuid) to authenticated;

-- ---------------------------------------------------------------------
-- 2) Política RLS: un admin puede insertar la fila de cualquier persona
--    en "usuarios" (no solo la propia). Se suma a la política existente,
--    no la reemplaza: Postgres evalúa varias políticas de INSERT con OR.
-- ---------------------------------------------------------------------
drop policy if exists "admin puede crear usuarios" on usuarios;
create policy "admin puede crear usuarios" on usuarios
  for insert with check (
    exists (select 1 from usuarios u where u.auth_id = auth.uid() and u.rol = 'admin')
  );
