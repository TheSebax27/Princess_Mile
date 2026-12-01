import { useCallback, useEffect, useState } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import type { PostIt } from '../types';

const COLORS = ['#fef08a', '#fca5a5', '#93c5fd', '#86efac', '#c4b5fd', '#fdba74'];

export function usePostIts() {
  const [postits, setPostits] = useState<PostIt[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!supabase) { setPostits([]); setLoading(false); return; }
    setLoading(true);
    const { data, error } = await supabase
      .from('postits')
      .select('id, texto, color, pos_x, pos_y, autor')
      .order('created_at', { ascending: true });
    if (!error && data) setPostits(data as PostIt[]);
    setLoading(false);
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  const add = useCallback(async (texto: string, autor: string, color?: string) => {
    if (!supabase) return false;
    if (!color) color = COLORS[Math.floor(Math.random() * COLORS.length)];
    const pos_x = Math.random() * 70;
    const pos_y = Math.random() * 60;
    const { error } = await supabase.from('postits').insert({ texto, color, pos_x, pos_y, autor });
    if (error) return false;
    await refresh();
    return true;
  }, [refresh]);

  const move = useCallback(async (id: string, pos_x: number, pos_y: number) => {
    if (!supabase) return false;
    const { error } = await supabase.from('postits').update({ pos_x, pos_y }).eq('id', id);
    if (error) return false;
    setPostits((prev) => prev.map((p) => p.id === id ? { ...p, pos_x, pos_y } : p));
    return true;
  }, []);

  const remove = useCallback(async (id: string) => {
    if (!supabase) return false;
    const { error } = await supabase.from('postits').delete().eq('id', id);
    if (error) return false;
    await refresh();
    return true;
  }, [refresh]);

  return { postits, apiAvailable: isSupabaseConfigured, loading, add, move, remove, COLORS };
}
