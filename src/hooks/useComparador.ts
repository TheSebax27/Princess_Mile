import { useCallback, useEffect, useState } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import type { Comparacion } from '../types';

export function useComparador() {
  const [items, setItems] = useState<Comparacion[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!supabase) { setItems([]); setLoading(false); return; }
    setLoading(true);
    const { data, error } = await supabase
      .from('comparador')
      .select('id, pregunta, respuesta_el, respuesta_ella, revelado')
      .order('orden', { ascending: true })
      .order('created_at', { ascending: true });
    if (!error && data) setItems(data as Comparacion[]);
    setLoading(false);
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  const add = useCallback(async (pregunta: string) => {
    if (!supabase) return false;
    const { error } = await supabase.from('comparador').insert({ pregunta });
    if (error) return false;
    await refresh();
    return true;
  }, [refresh]);

  const answer = useCallback(async (id: string, campo: 'respuesta_el' | 'respuesta_ella', valor: string) => {
    if (!supabase) return false;
    const { error } = await supabase.from('comparador').update({ [campo]: valor }).eq('id', id);
    if (error) return false;
    await refresh();
    return true;
  }, [refresh]);

  const reveal = useCallback(async (id: string) => {
    if (!supabase) return false;
    const { error } = await supabase.from('comparador').update({ revelado: true }).eq('id', id);
    if (error) return false;
    await refresh();
    return true;
  }, [refresh]);

  const remove = useCallback(async (id: string) => {
    if (!supabase) return false;
    const { error } = await supabase.from('comparador').delete().eq('id', id);
    if (error) return false;
    await refresh();
    return true;
  }, [refresh]);

  return { items, apiAvailable: isSupabaseConfigured, loading, add, answer, reveal, remove };
}
