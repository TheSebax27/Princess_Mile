import { useCallback, useEffect, useState } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import type { Deseo } from '../types';

export function useDeseos() {
  const [deseos, setDeseos] = useState<Deseo[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!supabase) { setDeseos([]); setLoading(false); return; }
    setLoading(true);
    const { data, error } = await supabase
      .from('deseos')
      .select('id, texto, cumplido')
      .order('cumplido', { ascending: true })
      .order('orden', { ascending: true })
      .order('created_at', { ascending: false });
    if (!error && data) setDeseos(data as Deseo[]);
    setLoading(false);
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  const add = useCallback(async (texto: string) => {
    if (!supabase) return false;
    const { error } = await supabase.from('deseos').insert({ texto });
    if (error) return false;
    await refresh();
    return true;
  }, [refresh]);

  const toggle = useCallback(async (id: string, cumplido: boolean) => {
    if (!supabase) return false;
    const { error } = await supabase.from('deseos').update({ cumplido }).eq('id', id);
    if (error) return false;
    await refresh();
    return true;
  }, [refresh]);

  const remove = useCallback(async (id: string) => {
    if (!supabase) return false;
    const { error } = await supabase.from('deseos').delete().eq('id', id);
    if (error) return false;
    await refresh();
    return true;
  }, [refresh]);

  return { deseos, apiAvailable: isSupabaseConfigured, loading, add, toggle, remove };
}
