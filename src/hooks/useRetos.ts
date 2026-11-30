import { useCallback, useEffect, useState } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import type { Reto } from '../types';

export function useRetos() {
  const [retos, setRetos] = useState<Reto[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!supabase) { setRetos([]); setLoading(false); return; }
    setLoading(true);
    const { data, error } = await supabase
      .from('retos')
      .select('id, titulo, descripcion, completado, fecha_completado')
      .order('completado', { ascending: true })
      .order('orden', { ascending: true })
      .order('created_at', { ascending: true });
    if (!error && data) setRetos(data as Reto[]);
    setLoading(false);
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  const add = useCallback(async (titulo: string, descripcion: string) => {
    if (!supabase) return false;
    const { error } = await supabase.from('retos').insert({ titulo, descripcion });
    if (error) return false;
    await refresh();
    return true;
  }, [refresh]);

  const toggle = useCallback(async (id: string, completado: boolean) => {
    if (!supabase) return false;
    const { error } = await supabase.from('retos').update({
      completado,
      fecha_completado: completado ? new Date().toISOString() : null,
    }).eq('id', id);
    if (error) return false;
    await refresh();
    return true;
  }, [refresh]);

  const remove = useCallback(async (id: string) => {
    if (!supabase) return false;
    const { error } = await supabase.from('retos').delete().eq('id', id);
    if (error) return false;
    await refresh();
    return true;
  }, [refresh]);

  return { retos, apiAvailable: isSupabaseConfigured, loading, add, toggle, remove };
}
