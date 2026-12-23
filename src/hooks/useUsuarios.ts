import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import type { Rol, Usuario } from '../types';

export function useUsuarios(activo: boolean) {
  const { pauseAuthListener, resumeAuthListener } = useAuth();
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    if (!supabase || !activo) return;
    setLoading(true);
    const { data } = await supabase.from('usuarios').select('*').order('nombre');
    if (data) setUsuarios(data as Usuario[]);
    setLoading(false);
  }, [activo]);

  useEffect(() => { refresh(); }, [refresh]);

  const cambiarRol = useCallback(async (id: string, rol: Rol) => {
    if (!supabase) return false;
    const { error } = await supabase.from('usuarios').update({ rol }).eq('id', id);
    if (error) return false;
    await refresh();
    return true;
  }, [refresh]);

  const crearUsuario = useCallback(async (email: string, password: string, nombre: string, rol: Rol) => {
    if (!supabase) return { ok: false, error: 'Supabase no configurado' };

    const { data: { session: adminSession } } = await supabase.auth.getSession();

    pauseAuthListener();
    try {
      const { data, error: authErr } = await supabase.auth.signUp({ email, password });
      if (authErr) return { ok: false, error: authErr.message };
      if (!data.user) return { ok: false, error: 'No se pudo crear el usuario' };
      if (data.user.identities?.length === 0) return { ok: false, error: 'Ese correo ya está registrado' };

      const authId = data.user.id;

      if (adminSession && data.session) {
        await supabase.auth.setSession({
          access_token: adminSession.access_token,
          refresh_token: adminSession.refresh_token,
        });
      }

      const { error: rpcErr } = await supabase.rpc('admin_confirm_user', { user_id: authId });
      if (rpcErr) return { ok: false, error: `Confirmar: ${rpcErr.message}` };

      const { error: dbErr } = await supabase.from('usuarios').insert({
        auth_id: authId,
        nombre,
        rol,
      });
      if (dbErr) return { ok: false, error: `Insertar: ${dbErr.message}` };

      await refresh();
      return { ok: true, error: null };
    } catch (err) {
      const mensaje = err instanceof Error ? err.message : 'Error inesperado al crear el usuario';
      return { ok: false, error: mensaje };
    } finally {
      resumeAuthListener();
    }
  }, [refresh, pauseAuthListener, resumeAuthListener]);

  const eliminarUsuario = useCallback(async (id: string, _authId: string) => {
    if (!supabase) return false;
    const { error } = await supabase.from('usuarios').delete().eq('id', id);
    if (error) return false;
    await refresh();
    return true;
  }, [refresh]);

  return { usuarios, loading, cambiarRol, crearUsuario, eliminarUsuario };
}
