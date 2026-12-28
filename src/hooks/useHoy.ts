import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import type { Comparacion } from '../types';

export interface Novedad {
  ruta: string;
  uno: string;
  varios: string;
  total: number;
}

export interface Recuerdo {
  titulo: string;
  fecha: string;
  foto: string | null;
  ruta: string;
  etiqueta: string;
}

export interface ProximoPlan {
  lugar: string;
  fecha: string;
  nota: string | null;
}

const FUENTES: { tabla: string; ruta: string; uno: string; varios: string; conAutor?: boolean }[] = [
  { tabla: 'mensajes', ruta: '/mensajes', uno: 'mensaje', varios: 'mensajes' },
  { tabla: 'comentarios_mensaje', ruta: '/mensajes', uno: 'respuesta', varios: 'respuestas', conAutor: true },
  { tabla: 'postits', ruta: '/muro', uno: 'post-it', varios: 'post-its', conAutor: true },
  { tabla: 'galeria', ruta: '/galeria', uno: 'foto', varios: 'fotos' },
  { tabla: 'audios', ruta: '/audios', uno: 'audio', varios: 'audios' },
  { tabla: 'voces', ruta: '/voces', uno: 'nota de voz', varios: 'notas de voz' },
  { tabla: 'recuerda_a_ella', ruta: '/recuerda', uno: 'cosa que me recuerda a ti', varios: 'cosas que me recuerdan a ti' },
  { tabla: 'nuestro_mundo', ruta: '/nuestro-mundo', uno: 'lugar', varios: 'lugares' },
  { tabla: 'deseos', ruta: '/deseos', uno: 'deseo', varios: 'deseos' },
  { tabla: 'retos', ruta: '/retos', uno: 'reto', varios: 'retos' },
  { tabla: 'pelis', ruta: '/pelis', uno: 'peli o serie', varios: 'pelis o series' },
  { tabla: 'planes', ruta: '/planes', uno: 'plan', varios: 'planes' },
];

// La marca de "desde cuándo" se fija una vez por pestaña para que las novedades
// no desaparezcan al volver al inicio.
function obtenerDesde(authId: string): string {
  const claveSesion = `princesa-mile:hoy-desde:${authId}`;
  const fijada = sessionStorage.getItem(claveSesion);
  if (fijada) return fijada;

  const claveVisita = `princesa-mile:ultima-visita:${authId}`;
  const haceUnaSemana = new Date(Date.now() - 7 * 86_400_000).toISOString();
  const desde = localStorage.getItem(claveVisita) ?? haceUnaSemana;
  sessionStorage.setItem(claveSesion, desde);
  localStorage.setItem(claveVisita, new Date().toISOString());
  return desde;
}

function fechaLocalISO(d: Date): string {
  const mes = String(d.getMonth() + 1).padStart(2, '0');
  const dia = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mes}-${dia}`;
}

function mesesEntre(fecha: string, hoy: string): number {
  return (Number(hoy.slice(0, 4)) - Number(fecha.slice(0, 4))) * 12 + Number(hoy.slice(5, 7)) - Number(fecha.slice(5, 7));
}

function elegirRecuerdo(candidatos: Omit<Recuerdo, 'etiqueta'>[], hoy: string): Recuerdo | null {
  const pasados = candidatos.filter((c) => c.fecha && c.fecha < hoy);
  if (pasados.length === 0) return null;

  const mismoDia = pasados.filter((c) => c.fecha.slice(8, 10) === hoy.slice(8, 10));
  const aniversario = mismoDia.find((c) => c.fecha.slice(5, 7) === hoy.slice(5, 7));
  const elegido = aniversario ?? mismoDia[0];

  if (elegido) {
    const meses = mesesEntre(elegido.fecha, hoy);
    const etiqueta = aniversario
      ? meses === 12 ? 'Un día como hoy, hace un año' : `Un día como hoy, hace ${meses / 12} años`
      : meses === 1 ? 'Hace un mes exacto' : `Hace ${meses} meses exactos`;
    return { ...elegido, etiqueta };
  }

  // Sin coincidencia de día: uno distinto cada día, pero estable durante el día.
  const indice = Math.floor(new Date(`${hoy}T00:00:00`).getTime() / 86_400_000) % pasados.length;
  return { ...pasados[indice], etiqueta: 'Para recordar hoy' };
}

export function useHoy() {
  const { authId, nombre } = useAuth();
  const [novedades, setNovedades] = useState<Novedad[] | null>(null);
  const [recuerdo, setRecuerdo] = useState<Recuerdo | null | undefined>(undefined);
  const [pregunta, setPregunta] = useState<Comparacion | null | undefined>(undefined);
  const [plan, setPlan] = useState<ProximoPlan | null | undefined>(undefined);

  useEffect(() => {
    if (!supabase || !authId) return;
    const client = supabase;
    const desde = obtenerDesde(authId);
    let vigente = true;

    Promise.all(
      FUENTES.map(async ({ tabla, ruta, uno, varios, conAutor }) => {
        let consulta = client.from(tabla).select('id', { count: 'exact', head: true }).gt('created_at', desde);
        if (conAutor && nombre) consulta = consulta.neq('autor', nombre);
        const { count } = await consulta;
        return { ruta, uno, varios, total: count ?? 0 };
      }),
    ).then((lista) => {
      if (vigente) setNovedades(lista.filter((n) => n.total > 0));
    });
    return () => { vigente = false; };
  }, [authId, nombre]);

  useEffect(() => {
    if (!supabase) return;
    const client = supabase;
    const hoy = fechaLocalISO(new Date());

    const cargarRecuerdo = async () => {
      const [timeline, mundo, citas, planes] = await Promise.all([
        client.from('timeline').select('titulo, fecha'),
        client.from('nuestro_mundo').select('titulo, fecha, foto_url'),
        client.from('citas').select('titulo, fecha, foto_url').eq('completada', true),
        client.from('planes').select('lugar, fecha, foto').eq('estado', 'hecho'),
      ]);
      setRecuerdo(
        elegirRecuerdo(
          [
            ...(timeline.data ?? []).map((r) => ({ titulo: r.titulo, fecha: r.fecha, foto: null, ruta: '/fechas' })),
            ...(mundo.data ?? []).map((r) => ({ titulo: r.titulo, fecha: r.fecha, foto: r.foto_url, ruta: '/nuestro-mundo' })),
            ...(citas.data ?? []).map((r) => ({ titulo: r.titulo, fecha: r.fecha, foto: r.foto_url, ruta: '/citas' })),
            ...(planes.data ?? []).map((r) => ({ titulo: r.lugar, fecha: r.fecha, foto: r.foto, ruta: '/planes' })),
          ],
          hoy,
        ),
      );
    };

    const cargarPregunta = async () => {
      const { data } = await client
        .from('comparador')
        .select('id, pregunta, respuesta_el, respuesta_ella, revelado')
        .eq('revelado', false)
        .order('created_at', { ascending: true });
      const lista = (data ?? []) as Comparacion[];
      setPregunta(lista.find((p) => !p.respuesta_el || !p.respuesta_ella) ?? lista[0] ?? null);
    };

    const cargarPlan = async () => {
      const { data } = await client
        .from('planes')
        .select('lugar, fecha, nota')
        .eq('estado', 'por_hacer')
        .gte('fecha', hoy)
        .order('fecha', { ascending: true })
        .limit(1);
      setPlan((data?.[0] as ProximoPlan | undefined) ?? null);
    };

    cargarRecuerdo();
    cargarPregunta();
    cargarPlan();
  }, []);

  return { novedades, recuerdo, pregunta, plan };
}
