import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { ComentarioMensaje } from '../types';

const POLL_MS = 4000;

/**
 * Comentarios/respuestas de una carta puntual. Hace polling liviano mientras
 * está activo (ej. con el modal de la carta abierto) para que el otro vea la
 * respuesta nueva sin recargar, sin depender de Postgres Realtime habilitado.
 */
export function useComentariosMensaje(mensajeId: string | null) {
  const [comentarios, setComentarios] = useState<ComentarioMensaje[]>([]);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    if (!supabase || !mensajeId) { setComentarios([]); return; }
    const { data, error } = await supabase
      .from('comentarios_mensaje')
      .select('*')
      .eq('mensaje_id', mensajeId)
      .order('created_at', { ascending: true });
    if (!error && data) setComentarios(data as ComentarioMensaje[]);
  }, [mensajeId]);

  useEffect(() => {
    if (!mensajeId) { setComentarios([]); return; }
    setLoading(true);
    refresh().finally(() => setLoading(false));
    const id = setInterval(refresh, POLL_MS);
    return () => clearInterval(id);
  }, [mensajeId, refresh]);

  const add = useCallback(async (autor: string, texto: string) => {
    if (!supabase || !mensajeId) return false;
    const { error } = await supabase.from('comentarios_mensaje').insert({ mensaje_id: mensajeId, autor, texto });
    if (error) return false;
    await refresh();
    return true;
  }, [mensajeId, refresh]);

  return { comentarios, loading, add };
}
