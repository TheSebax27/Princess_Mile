import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles, History, HelpCircle, CalendarDays } from 'lucide-react';
import { useHoy } from '../../hooks/useHoy';
import { isSupabaseConfigured } from '../../lib/supabase';
import { thumbnailUrl, fallbackAOriginal } from '../../lib/image';

function Bloque({ icono, titulo, children }: { icono: ReactNode; titulo: string; children: ReactNode }) {
  return (
    <article className="glass flex flex-col rounded-2xl p-5">
      <div className="mb-3 flex items-center gap-2 text-red-bright">
        {icono}
        <h3 className="text-xs font-semibold uppercase tracking-[0.15em]">{titulo}</h3>
      </div>
      {children}
    </article>
  );
}

function Cargando() {
  return <div className="h-12 animate-pulse rounded-xl bg-white/[0.04]" aria-label="Cargando" />;
}

function Enlace({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link to={to} className="mt-auto inline-flex items-center gap-1 pt-3 text-sm text-red-bright transition-all hover:gap-2">
      {children} <ArrowRight className="h-3.5 w-3.5" />
    </Link>
  );
}

function textoRespuestas(el: string, ella: string) {
  if (!el && !ella) return 'Faltan las dos respuestas.';
  if (!el) return 'Falta la respuesta de él.';
  if (!ella) return 'Falta la respuesta de ella.';
  return 'Ya respondieron los dos: falta revelarla.';
}

export function Hoy() {
  const { novedades, recuerdo, pregunta, plan } = useHoy();

  if (!isSupabaseConfigured) return null;

  return (
    <section className="mb-8">
      <h2 className="mb-4 font-display text-2xl font-semibold">Hoy</h2>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Bloque icono={<Sparkles className="h-4 w-4" />} titulo="Desde tu última visita">
          {novedades === null ? (
            <Cargando />
          ) : novedades.length === 0 ? (
            <p className="text-sm text-text-muted">Nada nuevo todavía. ¿Dejas algo tú?</p>
          ) : (
            <ul className="flex flex-wrap gap-2">
              {novedades.map((n) => (
                <li key={n.uno}>
                  <Link to={n.ruta} className="block rounded-full bg-red/15 px-3 py-1.5 text-sm transition-colors hover:bg-red/30">
                    {n.total} {n.total === 1 ? n.uno : n.varios}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Bloque>

        <Bloque icono={<History className="h-4 w-4" />} titulo={recuerdo?.etiqueta ?? 'Recuerdo del día'}>
          {recuerdo === undefined ? (
            <Cargando />
          ) : recuerdo === null ? (
            <p className="text-sm text-text-muted">Todavía no hay recuerdos con fecha.</p>
          ) : (
            <>
              <div className="flex items-center gap-3">
                {recuerdo.foto && (
                  <img src={thumbnailUrl(recuerdo.foto, 200)} alt="" loading="lazy" onError={fallbackAOriginal(recuerdo.foto)} className="h-16 w-16 shrink-0 rounded-xl object-cover" />
                )}
                <div className="min-w-0">
                  <p className="font-display text-lg font-medium">{recuerdo.titulo}</p>
                  <p className="text-xs text-text-muted">
                    {new Date(`${recuerdo.fecha}T00:00:00`).toLocaleDateString('es-CO', { day: 'numeric', month: 'long', year: 'numeric' })}
                  </p>
                </div>
              </div>
              <Enlace to={recuerdo.ruta}>Revivirlo</Enlace>
            </>
          )}
        </Bloque>

        <Bloque icono={<HelpCircle className="h-4 w-4" />} titulo="Pregunta pendiente">
          {pregunta === undefined ? (
            <Cargando />
          ) : pregunta === null ? (
            <p className="text-sm text-text-muted">No hay preguntas pendientes.</p>
          ) : (
            <>
              <p className="font-display text-lg font-medium">{pregunta.pregunta}</p>
              <p className="mt-1 text-xs text-text-muted">{textoRespuestas(pregunta.respuesta_el, pregunta.respuesta_ella)}</p>
              <Enlace to="/comparador">Ir a la pregunta</Enlace>
            </>
          )}
        </Bloque>

        <Bloque icono={<CalendarDays className="h-4 w-4" />} titulo="Próximo plan">
          {plan === undefined ? (
            <Cargando />
          ) : plan === null ? (
            <>
              <p className="text-sm text-text-muted">No hay planes con fecha próxima.</p>
              <Enlace to="/planes">Inventar uno</Enlace>
            </>
          ) : (
            <>
              <p className="font-display text-lg font-medium">{plan.lugar}</p>
              <p className="text-xs text-text-muted">
                {new Date(`${plan.fecha}T00:00:00`).toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' })}
              </p>
              {plan.nota && <p className="mt-2 line-clamp-2 text-sm text-text-muted">{plan.nota}</p>}
              <Enlace to="/planes">Ver planes</Enlace>
            </>
          )}
        </Bloque>
      </div>
    </section>
  );
}
