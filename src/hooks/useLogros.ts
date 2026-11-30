import { useCallback, useEffect, useState } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import type { Logro } from '../types';

export function useLogros() {
  const [logros, setLogros] = useState<Logro[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!supabase) { setLogros([]); setLoading(false); return; }
    setLoading(true);
    const { data, error } = await supabase
      .from('logros')
      .select('id, titulo, descripcion, icono, desbloqueado, fecha_desbloqueo')
      .order('desbloqueado', { ascending: false })
      .order('orden', { ascending: true })
      .order('created_at', { ascending: true });
    if (!error && data) setLogros(data as Logro[]);
    setLoading(false);
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  const add = useCallback(async (titulo: string, descripcion: string, icono: string) => {
    if (!supabase) return false;
    const { error } = await supabase.from('logros').insert({ titulo, descripcion, icono });
    if (error) return false;
    await refresh();
    return true;
  }, [refresh]);

  const unlock = useCallback(async (id: string) => {
    if (!supabase) return false;
    const { error } = await supabase.from('logros').update({
      desbloqueado: true,
      fecha_desbloqueo: new Date().toISOString(),
    }).eq('id', id);
    if (error) return false;
    await refresh();
    return true;
  }, [refresh]);

  const remove = useCallback(async (id: string) => {
    if (!supabase) return false;
    const { error } = await supabase.from('logros').delete().eq('id', id);
    if (error) return false;
    await refresh();
    return true;
  }, [refresh]);

  return { logros, apiAvailable: isSupabaseConfigured, loading, add, unlock, remove };
}
