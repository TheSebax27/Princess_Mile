import { useEffect, useState } from 'react';
import type { RealtimeChannel } from '@supabase/supabase-js';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';

export interface UsuarioActivo {
  auth_id: string;
  nombre: string;
}

interface PresenceMeta {
  nombre: string;
}

/**
 * Lista en tiempo real de quién está con la web abierta ahora mismo, usando
 * Supabase Realtime Presence (no toca ninguna tabla, es efímero). Cada pestaña
 * se "anuncia" en un canal compartido y todas las demás se enteran al instante.
 */
export function usePresence(): UsuarioActivo[] {
  const { authId, nombre } = useAuth();
  const [activos, setActivos] = useState<UsuarioActivo[]>([]);

  useEffect(() => {
    if (!supabase || !isSupabaseConfigured || !authId || !nombre) {
      setActivos([]);
      return;
    }
    const client = supabase;

    const channel: RealtimeChannel = client.channel('usuarios-en-linea', {
      config: { presence: { key: authId } },
    });

    channel.on('presence', { event: 'sync' }, () => {
      const state = channel.presenceState<PresenceMeta>();
      const lista = Object.entries(state).map(([auth_id, metas]) => ({
        auth_id,
        nombre: metas[0]?.nombre ?? 'Alguien',
      }));
      setActivos(lista);
    });

    channel.subscribe((status) => {
      if (status === 'SUBSCRIBED') {
        channel.track({ nombre, online_at: new Date().toISOString() });
      }
    });

    return () => {
      client.removeChannel(channel);
    };
  }, [authId, nombre]);

  return activos;
}
