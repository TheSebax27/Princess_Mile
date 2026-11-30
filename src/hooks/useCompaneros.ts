import { useCallback, useEffect, useState } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import type { Companero } from '../types';

const BUCKET = 'companeros-fotos';

function pathFromPublicUrl(url: string): string | null {
  const marker = `/storage/v1/object/public/${BUCKET}/`;
  const idx = url.indexOf(marker);
  return idx === -1 ? null : url.slice(idx + marker.length);
}

export function useCompaneros() {
  const [companeros, setCompaneros] = useState<Companero[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  const refresh = useCallback(async () => {
    if (!supabase) { setCompaneros([]); setLoading(false); return; }
    setLoading(true);
    const { data, error } = await supabase
      .from('companeros')
      .select('id, nombre, foto_url')
      .order('orden', { ascending: true })
      .order('created_at', { ascending: true });
    if (!error && data) setCompaneros(data as Companero[]);
    setLoading(false);
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  const add = useCallback(async (file: File, nombre: string) => {
    if (!supabase) throw new Error('Supabase no está configurado');
    setUploading(true);
    try {
      const ext = file.name.split('.').pop() || 'jpg';
      const path = `${crypto.randomUUID()}.${ext}`;
      const { error: upErr } = await supabase.storage.from(BUCKET).upload(path, file, { cacheControl: '3600', upsert: false });
      if (upErr) throw new Error(upErr.message);
      const foto_url = supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
      const { error: dbErr } = await supabase.from('companeros').insert({ foto_url, nombre });
      if (dbErr) throw new Error(dbErr.message);
      await refresh();
    } finally { setUploading(false); }
  }, [refresh]);

  const remove = useCallback(async (id: string) => {
    if (!supabase) return false;
    const item = companeros.find((c) => c.id === id);
    const { error } = await supabase.from('companeros').delete().eq('id', id);
    if (error) return false;
    if (item) {
      const path = pathFromPublicUrl(item.foto_url);
      if (path) await supabase.storage.from(BUCKET).remove([path]).catch(() => undefined);
    }
    await refresh();
    return true;
  }, [refresh, companeros]);

  return { companeros, apiAvailable: isSupabaseConfigured, loading, uploading, add, remove };
}
