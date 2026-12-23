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

// Varias partes de la web (el Header global y el panel de Ajustes) usan este
// mismo hook a la vez. Se comparte UN solo canal entre todas con conteo de
// referencias: si cada una abriera y cerrara el suyo, la que se desmonta
// primero rompería el canal para las demás (quedaban sin presencia hasta
// refrescar la página).
let canal: RealtimeChannel | null = null;
let suscriptores = 0;
let activosActuales: UsuarioActivo[] = [];
const listeners = new Set<(activos: UsuarioActivo[]) => void>();

function avisarATodos(activos: UsuarioActivo[]) {
  activosActuales = activos;
  listeners.forEach((fn) => fn(activos));
}

/**
 * Lista en tiempo real de quién está con la web abierta ahora mismo, usando
 * Supabase Realtime Presence (no toca ninguna tabla, es efímero). Cada pestaña
 * se "anuncia" en un canal compartido y todas las demás se enteran al instante.
 */
export function usePresence(): UsuarioActivo[] {
  const { authId, nombre } = useAuth();
  const [activos, setActivos] = useState<UsuarioActivo[]>(activosActuales);

  useEffect(() => {
    if (!supabase || !isSupabaseConfigured || !authId || !nombre) return;
    const client = supabase;

    listeners.add(setActivos);
    suscriptores += 1;

    if (!canal) {
      const nuevoCanal = client.channel('usuarios-en-linea', {
        config: { presence: { key: authId } },
      });

      nuevoCanal.on('presence', { event: 'sync' }, () => {
        const state = nuevoCanal.presenceState<PresenceMeta>();
        const lista = Object.entries(state).map(([auth_id, metas]) => ({
          auth_id,
          nombre: metas[0]?.nombre ?? 'Alguien',
        }));
        avisarATodos(lista);
      });

      nuevoCanal.subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          nuevoCanal.track({ nombre, online_at: new Date().toISOString() });
        }
      });

      canal = nuevoCanal;
    }

    return () => {
      listeners.delete(setActivos);
      suscriptores -= 1;
      if (suscriptores <= 0 && canal) {
        client.removeChannel(canal);
        canal = null;
        activosActuales = [];
      }
    };
  }, [authId, nombre]);

  return activos;
}
