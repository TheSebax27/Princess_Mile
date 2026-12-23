import { useCallback, useEffect, useState } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import type { Cita } from '../types';

export function useCitas() {
  const [citas, setCitas] = useState<Cita[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!supabase) { setCitas([]); setLoading(false); return; }
    setLoading(true);
    const { data, error } = await supabase
      .from('citas')
      .select('id, numero, titulo, lugar, descripcion, fecha, foto_url, completada')
      .order('numero', { ascending: true });
    if (!error && data) setCitas(data as Cita[]);
    setLoading(false);
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  const add = useCallback(async (titulo: string, lugar: string, descripcion: string, foto_url: string | null) => {
    if (!supabase) return false;
    const nextNum = citas.length > 0 ? Math.max(...citas.map(c => c.numero)) + 1 : 1;
    const { error } = await supabase.from('citas').insert({ titulo, lugar, descripcion, foto_url, numero: nextNum });
    if (error) return false;
    await refresh();
    return true;
  }, [refresh, citas]);

  const complete = useCallback(async (id: string, fecha: string) => {
    if (!supabase) return false;
    const { error } = await supabase.from('citas').update({
      completada: true,
      fecha,
    }).eq('id', id);
    if (error) return false;
    await refresh();
    return true;
  }, [refresh]);

  const uncomplete = useCallback(async (id: string) => {
    if (!supabase) return false;
    const { error } = await supabase.from('citas').update({
      completada: false,
      fecha: null,
    }).eq('id', id);
    if (error) return false;
    await refresh();
    return true;
  }, [refresh]);

  const remove = useCallback(async (id: string) => {
    if (!supabase) return false;
    const { error } = await supabase.from('citas').delete().eq('id', id);
    if (error) return false;
    await refresh();
    return true;
  }, [refresh]);

  return { citas, apiAvailable: isSupabaseConfigured, loading, add, complete, uncomplete, remove };
}
