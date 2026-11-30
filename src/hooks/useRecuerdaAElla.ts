import { useCallback, useEffect, useState } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import type { RecuerdaAElla } from '../types';

const BUCKET = 'recuerda-fotos';

function pathFromPublicUrl(url: string): string | null {
  const marker = `/storage/v1/object/public/${BUCKET}/`;
  const idx = url.indexOf(marker);
  return idx === -1 ? null : url.slice(idx + marker.length);
}

export function useRecuerdaAElla() {
  const [items, setItems] = useState<RecuerdaAElla[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  const refresh = useCallback(async () => {
    if (!supabase) { setItems([]); setLoading(false); return; }
    setLoading(true);
    const { data, error } = await supabase
      .from('recuerda_a_ella')
      .select('id, foto_url, texto')
      .order('orden', { ascending: true })
      .order('created_at', { ascending: false });
    if (!error && data) setItems(data as RecuerdaAElla[]);
    setLoading(false);
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  const add = useCallback(async (file: File, texto?: string) => {
    if (!supabase) throw new Error('Supabase no está configurado');
    setUploading(true);
    try {
      const ext = file.name.split('.').pop() || 'jpg';
      const path = `${crypto.randomUUID()}.${ext}`;
      const { error: upErr } = await supabase.storage.from(BUCKET).upload(path, file, { cacheControl: '3600', upsert: false });
      if (upErr) throw new Error(upErr.message);
      const foto_url = supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
      const { error: dbErr } = await supabase.from('recuerda_a_ella').insert({ foto_url, texto: texto || null });
      if (dbErr) throw new Error(dbErr.message);
      await refresh();
    } finally { setUploading(false); }
  }, [refresh]);

  const remove = useCallback(async (id: string) => {
    if (!supabase) return false;
    const item = items.find((i) => i.id === id);
    const { error } = await supabase.from('recuerda_a_ella').delete().eq('id', id);
    if (error) return false;
    if (item) {
      const path = pathFromPublicUrl(item.foto_url);
      if (path) await supabase.storage.from(BUCKET).remove([path]).catch(() => undefined);
    }
    await refresh();
    return true;
  }, [refresh, items]);

  return { items, apiAvailable: isSupabaseConfigured, loading, uploading, add, remove };
}
