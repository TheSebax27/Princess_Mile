import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { Cupon } from '../types';

export function useCupones() {
  const [cupones, setCupones] = useState<Cupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!supabase) { setLoading(false); return; }
    const { data, error } = await supabase
      .from('cupones')
      .select('id, titulo, descripcion, vence, canjeado_en, created_at')
      .order('created_at', { ascending: true });
    if (error) setError(error.message);
    else { setError(null); setCupones(data as Cupon[]); }
    setLoading(false);
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  const add = useCallback(async (titulo: string, descripcion: string, vence: string) => {
    if (!supabase) return false;
    const { error } = await supabase.from('cupones').insert({ titulo, descripcion, vence: vence || null });
    if (error) return false;
    await refresh();
    return true;
  }, [refresh]);

  const canjear = useCallback(async (id: string) => {
    if (!supabase) return false;
    // Con RLS un update rechazado no da error: hay que mirar si cambió alguna fila
    const { data, error } = await supabase
      .from('cupones')
      .update({ canjeado_en: new Date().toISOString() })
      .eq('id', id)
      .is('canjeado_en', null)
      .select('id');
    await refresh();
    return !error && (data?.length ?? 0) > 0;
  }, [refresh]);

  const remove = useCallback(async (id: string) => {
    if (!supabase) return false;
    const { data, error } = await supabase.from('cupones').delete().eq('id', id).select('id');
    await refresh();
    return !error && (data?.length ?? 0) > 0;
  }, [refresh]);

  return { cupones, loading, error, add, canjear, remove };
}
