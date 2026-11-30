-- Permite a un admin insertar filas en "usuarios" con cualquier rol
-- (la política original solo deja insertar tu propia fila como visualizador).
-- Pégalo en el SQL Editor de Supabase y dale Run.

create policy "admin puede crear usuarios" on usuarios
  for insert with check (
    exists (select 1 from usuarios u where u.auth_id = auth.uid() and u.rol = 'admin')
  );
