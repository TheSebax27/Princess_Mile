import { useCallback, useEffect, useRef, useState } from 'react';
import type { RealtimeChannel } from '@supabase/supabase-js';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';

const EXPIRA_MS = 3000;
const THROTTLE_MS = 1500;

interface TypingPayload {
  authId: string;
  nombre: string;
}

/**
 * Indicador tipo "Mile está escribiendo...". Usa Supabase Realtime Broadcast
 * (efímero, no toca ninguna tabla): cada quien avisa por un canal compartido
 * mientras escribe, y si no vuelve a avisar en unos segundos se asume que paró.
 *
 * `canal` identifica el lugar (ej. "postits", "mensajes") para no mezclar
 * indicadores de secciones distintas.
 */
export function useTypingIndicator(canal: string) {
  const { authId, nombre } = useAuth();
  const [escribiendo, setEscribiendo] = useState<string[]>([]);
  const channelRef = useRef<RealtimeChannel | null>(null);
  const timeoutsRef = useRef<Record<string, ReturnType<typeof setTimeout>>>({});
  const lastSentRef = useRef(0);

  useEffect(() => {
    if (!supabase || !isSupabaseConfigured || !authId) return;
    const client = supabase;

    const channel = client.channel(`escribiendo:${canal}`);
    channelRef.current = channel;

    channel.on('broadcast', { event: 'typing' }, ({ payload }) => {
      const { authId: otroId, nombre: otroNombre } = payload as TypingPayload;
      if (otroId === authId) return;

      setEscribiendo((prev) => (prev.includes(otroNombre) ? prev : [...prev, otroNombre]));

      clearTimeout(timeoutsRef.current[otroId]);
      timeoutsRef.current[otroId] = setTimeout(() => {
        setEscribiendo((prev) => prev.filter((n) => n !== otroNombre));
      }, EXPIRA_MS);
    });

    channel.subscribe();

    const timeouts = timeoutsRef.current;
    return () => {
      client.removeChannel(channel);
      Object.values(timeouts).forEach(clearTimeout);
    };
  }, [canal, authId]);

  const notificarEscribiendo = useCallback(() => {
    if (!channelRef.current || !nombre || !authId) return;
    const ahora = Date.now();
    if (ahora - lastSentRef.current < THROTTLE_MS) return;
    lastSentRef.current = ahora;
    channelRef.current.send({
      type: 'broadcast',
      event: 'typing',
      payload: { authId, nombre } satisfies TypingPayload,
    });
  }, [nombre, authId]);

  return { escribiendo, notificarEscribiendo };
}
