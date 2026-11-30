import { useCallback, useEffect, useState } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import type { LugarMundo } from '../types';

const BUCKET = 'mundo-fotos';

function pathFromPublicUrl(url: string): string | null {
  const marker = `/storage/v1/object/public/${BUCKET}/`;
  const idx = url.indexOf(marker);
  return idx === -1 ? null : url.slice(idx + marker.length);
}

export function useNuestroMundo() {
  const [lugares, setLugares] = useState<LugarMundo[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  const refresh = useCallback(async () => {
    if (!supabase) { setLugares([]); setLoading(false); return; }
    setLoading(true);
    const { data, error } = await supabase
      .from('nuestro_mundo')
      .select('id, titulo, descripcion, foto_url, fecha, ubicacion')
      .order('orden', { ascending: true })
      .order('created_at', { ascending: false });
    if (!error && data) setLugares(data as LugarMundo[]);
    setLoading(false);
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  const add = useCallback(async (file: File | null, titulo: string, descripcion?: string, fecha?: string, ubicacion?: string) => {
    if (!supabase) throw new Error('Supabase no está configurado');
    setUploading(true);
    try {
      let foto_url: string | null = null;
      if (file) {
        const ext = file.name.split('.').pop() || 'jpg';
        const path = `${crypto.randomUUID()}.${ext}`;
        const { error: upErr } = await supabase.storage.from(BUCKET).upload(path, file, { cacheControl: '3600', upsert: false });
        if (upErr) throw new Error(upErr.message);
        foto_url = supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
      }
      const { error: dbErr } = await supabase.from('nuestro_mundo').insert({
        titulo, descripcion: descripcion || null, foto_url, fecha: fecha || null, ubicacion: ubicacion || null,
      });
      if (dbErr) throw new Error(dbErr.message);
      await refresh();
    } finally { setUploading(false); }
  }, [refresh]);

  const remove = useCallback(async (id: string) => {
    if (!supabase) return false;
    const lugar = lugares.find((l) => l.id === id);
    const { error } = await supabase.from('nuestro_mundo').delete().eq('id', id);
    if (error) return false;
    if (lugar?.foto_url) {
      const path = pathFromPublicUrl(lugar.foto_url);
      if (path) await supabase.storage.from(BUCKET).remove([path]).catch(() => undefined);
    }
    await refresh();
    return true;
  }, [refresh, lugares]);

  return { lugares, apiAvailable: isSupabaseConfigured, loading, uploading, add, remove };
}
