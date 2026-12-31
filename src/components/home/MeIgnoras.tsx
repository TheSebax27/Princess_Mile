import { useEffect, useState } from 'react';
import { MessageCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { GlassCard } from '../ui/GlassCard';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../lib/supabase';
import { MENSAJES_NO_TE_IGNORO } from '../../data/mensajesNoTeIgnoro';

const MENSAJE_WHATSAPP = 'Oye 😤 ¿me estás ignorando? Reporte oficial enviado desde mi página de princesa.';

const CLAVE = 'princesa-mile:reclamos';
const CLAVE_VISTOS = 'princesa-mile:mensajes-ignoro-vistos';

interface Reclamo {
  id: string;
  mensaje: string;
  created_at: string;
}

function reclamosDeHoy() {
  try {
    const guardado = JSON.parse(localStorage.getItem(CLAVE) ?? '{}');
    return guardado.dia === new Date().toDateString() ? Number(guardado.total) || 0 : 0;
  } catch {
    return 0;
  }
}

function siguienteMensaje() {
  let vistos: number[] = [];
  try {
    const guardado = JSON.parse(localStorage.getItem(CLAVE_VISTOS) ?? '[]');
    if (Array.isArray(guardado)) vistos = guardado;
  } catch {
    vistos = [];
  }
  let libres = MENSAJES_NO_TE_IGNORO.map((_, i) => i).filter((i) => !vistos.includes(i));
  if (libres.length === 0) {
    vistos = [];
    libres = MENSAJES_NO_TE_IGNORO.map((_, i) => i);
  }
  const elegido = libres[Math.floor(Math.random() * libres.length)];
  localStorage.setItem(CLAVE_VISTOS, JSON.stringify([...vistos, elegido]));
  return MENSAJES_NO_TE_IGNORO[elegido];
}

export function MeIgnoras() {
  const { esEmisor } = useAuth();
  return esEmisor ? <ReclamosRecibidos /> : <Reclamar />;
}

// Lo que ve ella
function Reclamar() {
  const [total, setTotal] = useState(reclamosDeHoy);
  const [mensaje, setMensaje] = useState<string | null>(null);

  const reclamar = () => {
    const nuevo = reclamosDeHoy() + 1;
    const respuesta = siguienteMensaje();
    localStorage.setItem(CLAVE, JSON.stringify({ dia: new Date().toDateString(), total: nuevo }));
    setTotal(nuevo);
    setMensaje(respuesta);
    // Si falla el guardado ella igual ve la respuesta
    supabase?.from('reclamos').insert({ mensaje: respuesta }).then(({ error }) => {
      if (error) console.error('No se guardó el reclamo:', error.message);
    });
  };

  return (
    <GlassCard as="article" className="mb-8 p-6 text-center">
      <h2 className="font-display text-xl font-medium">¿Te estoy ignorando?</h2>
      <p className="mt-1 text-sm text-text-muted">Para esos cinco minutos eternos sin respuesta.</p>

      <button
        type="button"
        onClick={reclamar}
        className="mt-4 rounded-full bg-gradient-to-r from-red-dark to-red px-6 py-3 text-sm font-semibold transition-transform active:scale-95"
      >
        {total === 0 ? 'Sí, me estás ignorando' : 'Me sigues ignorando'}
      </button>

      <div role="status">
        {mensaje && <p className="mx-auto mt-4 max-w-md text-base">{mensaje}</p>}
      </div>

      {total > 0 && (
        <>
          <p className="mt-2 text-xs text-text-muted">{total === 1 ? '1 reclamo hoy' : `${total} reclamos hoy`}</p>
          <a
            href={`https://wa.me/?text=${encodeURIComponent(MENSAJE_WHATSAPP)}`}
            target="_blank"
            rel="noreferrer"
            className="mt-3 inline-flex items-center gap-2 text-sm text-red-bright hover:underline"
          >
            <MessageCircle className="h-4 w-4" /> Reclamarme por WhatsApp
          </a>
        </>
      )}
    </GlassCard>
  );
}

// Lo que ves tú
function ReclamosRecibidos() {
  const [reclamos, setReclamos] = useState<Reclamo[]>([]);

  useEffect(() => {
    supabase
      ?.from('reclamos')
      .select('id, mensaje, created_at')
      .eq('visto', false)
      .order('created_at', { ascending: false })
      .then(({ data, error }) => {
        if (error) console.error('No se cargaron los reclamos:', error.message);
        else setReclamos(data as Reclamo[]);
      });
  }, []);

  const marcarVistos = async () => {
    if (!supabase) return;
    const { error } = await supabase
      .from('reclamos')
      .update({ visto: true })
      .in('id', reclamos.map((r) => r.id));
    if (error) toast.error('No se pudo marcar');
    else setReclamos([]);
  };

  return (
    <GlassCard as="article" className="mb-8 p-6">
      <h2 className="font-display text-xl font-medium">Reclamos de tu princesa</h2>

      {reclamos.length === 0 ? (
        <p className="mt-2 text-sm text-text-muted">Ningún reclamo nuevo. Vas bien.</p>
      ) : (
        <>
          <p className="mt-1 text-sm text-red-bright">
            {reclamos.length === 1 ? 'Tienes 1 reclamo sin ver' : `Tienes ${reclamos.length} reclamos sin ver`}
          </p>
          <ul className="mt-4 max-h-64 space-y-3 overflow-y-auto">
            {reclamos.map((r) => (
              <li key={r.id} className="border-l-2 border-red/60 pl-3">
                <p className="text-xs font-semibold">
                  {new Date(r.created_at).toLocaleString('es-CO', {
                    weekday: 'short',
                    day: 'numeric',
                    month: 'short',
                    hour: 'numeric',
                    minute: '2-digit',
                  })}
                </p>
                <p className="text-sm text-text-muted">Le salió: “{r.mensaje}”</p>
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={marcarVistos}
            className="mt-4 rounded-full border border-border px-5 py-2 text-sm transition-colors hover:border-red/60"
          >
            Ya los vi
          </button>
        </>
      )}
    </GlassCard>
  );
}
