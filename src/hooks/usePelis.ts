import { useCallback, useEffect, useState } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import type { Peli } from '../types';

const BUCKET = 'pelis-posters';

function pathFromPublicUrl(url: string): string | null {
  const marker = `/storage/v1/object/public/${BUCKET}/`;
  const idx = url.indexOf(marker);
  return idx === -1 ? null : url.slice(idx + marker.length);
}

export function usePelis() {
  const [pelis, setPelis] = useState<Peli[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  const refresh = useCallback(async () => {
    if (!supabase) { setPelis([]); setLoading(false); return; }
    setLoading(true);
    const { data, error } = await supabase
      .from('pelis')
      .select('id, titulo, tipo, poster_url, rating_el, rating_ella, comentario, vista')
      .order('created_at', { ascending: false });
    if (!error && data) setPelis(data as Peli[]);
    setLoading(false);
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  const add = useCallback(async (titulo: string, tipo: 'pelicula' | 'serie', poster?: File) => {
    if (!supabase) throw new Error('Supabase no configurado');
    setUploading(true);
    try {
      let poster_url: string | null = null;
      if (poster) {
        const ext = poster.name.split('.').pop() || 'jpg';
        const path = `${crypto.randomUUID()}.${ext}`;
        const { error: upErr } = await supabase.storage.from(BUCKET).upload(path, poster, { cacheControl: '3600', upsert: false });
        if (upErr) throw new Error(upErr.message);
        poster_url = supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
      }
      const { error: dbErr } = await supabase.from('pelis').insert({ titulo, tipo, poster_url });
      if (dbErr) throw new Error(dbErr.message);
      await refresh();
    } finally { setUploading(false); }
  }, [refresh]);

  const update = useCallback(async (id: string, fields: Partial<Pick<Peli, 'vista' | 'rating_el' | 'rating_ella' | 'comentario'>>) => {
    if (!supabase) return false;
    const { error } = await supabase.from('pelis').update(fields).eq('id', id);
    if (error) return false;
    await refresh();
    return true;
  }, [refresh]);

  const remove = useCallback(async (id: string) => {
    if (!supabase) return false;
    const item = pelis.find((p) => p.id === id);
    const { error } = await supabase.from('pelis').delete().eq('id', id);
    if (error) return false;
    if (item?.poster_url) {
      const path = pathFromPublicUrl(item.poster_url);
      if (path) await supabase.storage.from(BUCKET).remove([path]).catch(() => undefined);
    }
    await refresh();
    return true;
  }, [refresh, pelis]);

  return { pelis, apiAvailable: isSupabaseConfigured, loading, uploading, add, update, remove };
}
