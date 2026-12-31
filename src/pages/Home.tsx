import { useState, useEffect } from 'react';
import { motion, type Variants } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Mail, Image as ImageIcon, Music, ArrowRight, Heart, FileDown, Loader2, Share2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { GlassCard } from '../components/ui/GlassCard';
import { Hoy } from '../components/home/Hoy';
import { MeIgnoras } from '../components/home/MeIgnoras';
import { useSupabaseTable } from '../hooks/useSupabaseTable';
import { useGallery } from '../hooks/useGallery';
import { useResumenMilena } from '../hooks/useResumenMilena';
import { SPOTIFY_PLAYLIST_URL } from '../lib/spotify';
import { mensajesDemo, frasesDemo } from '../data/demoData';
import { thumbnailUrl, fallbackAOriginal } from '../lib/image';
import type { Mensaje } from '../types';
import perfilImg from '../assets/gallery/m2.jpeg';

const FECHA_INICIO = new Date(2026, 4, 14); // 14 de mayo 2026

function useContador() {
  const [diff, setDiff] = useState({ dias: 0, horas: 0, minutos: 0, segundos: 0 });
  useEffect(() => {
    function calc() {
      const now = Date.now();
      const ms = now - FECHA_INICIO.getTime();
      if (ms < 0) return;
      const s = Math.floor(ms / 1000);
      setDiff({
        dias: Math.floor(s / 86400),
        horas: Math.floor((s % 86400) / 3600),
        minutos: Math.floor((s % 3600) / 60),
        segundos: s % 60,
      });
    }
    calc();
    const id = setInterval(calc, 1000);
    return () => clearInterval(id);
  }, []);
  return diff;
}

const easeOut: [number, number, number, number] = [0.22, 1, 0.36, 1];

const container: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.12 } },
};
const item: Variants = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: easeOut } },
};

export function Home() {
  const { data: mensajes } = useSupabaseTable<Mensaje>('mensajes', mensajesDemo, { orderBy: 'fecha', ascending: false });
  const { fotos } = useGallery();
  const resumen = useResumenMilena();
  const [exportando, setExportando] = useState(false);
  const [generandoImg, setGenerandoImg] = useState(false);

  const contador = useContador();
  const ultimoMensaje = mensajes[0];
  const ultimaFoto = fotos.find((f) => f.puedeEliminar) ?? fotos[0];

  const handleExportar = async () => {
    setExportando(true);
    try {
      const { generarResumenMilenaPdf } = await import('../lib/generarResumenPdf');
      await generarResumenMilenaPdf({
        info: resumen.info,
        rasgos: resumen.rasgos,
        curiosidades: resumen.curiosidades,
        gustos: resumen.gustos,
        razones: resumen.razones,
        config: resumen.config,
        fotoUrl: perfilImg,
        playlistUrl: SPOTIFY_PLAYLIST_URL,
      });
      toast.success('PDF generado');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'No se pudo generar el PDF');
    } finally {
      setExportando(false);
    }
  };

  const handleImagen = async () => {
    setGenerandoImg(true);
    try {
      const { generarResumenImagen } = await import('../lib/generarResumenImagen');
      await generarResumenImagen({
        info: resumen.info,
        rasgos: resumen.rasgos,
        curiosidades: resumen.curiosidades,
        gustos: resumen.gustos,
        razones: resumen.razones,
        config: resumen.config,
        fotoUrl: perfilImg,
        playlistUrl: SPOTIFY_PLAYLIST_URL,
        contadorFecha: FECHA_INICIO,
      });
      toast.success('Imagen lista');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'No se pudo generar la imagen');
    } finally {
      setGenerandoImg(false);
    }
  };

  return (
    <div>
      {/* Hero */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6 }}
        className="glass relative mb-8 overflow-hidden rounded-3xl px-6 py-10 sm:px-10 sm:py-14"
      >
        <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-red/10 blur-3xl" />
        <div className="relative flex flex-col items-start gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-xl">
            <div className="mb-3 flex items-center gap-2 text-red-bright">
              <Heart className="h-4 w-4" fill="currentColor" />
              <span className="text-xs font-semibold uppercase tracking-[0.2em]">Bienvenida de nuevo</span>
            </div>
            <h1 className="font-display text-3xl font-semibold leading-tight sm:text-4xl">
              {frasesDemo[0].texto}
            </h1>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                to="/galeria"
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-red-dark to-red px-6 py-3 text-sm font-semibold shadow-lg shadow-red/20 transition-transform hover:-translate-y-0.5"
              >
                Descubrir <ArrowRight className="h-4 w-4" />
              </Link>
              {/* Mobile export buttons */}
              <button
                onClick={handleExportar}
                disabled={exportando || resumen.loading}
                aria-label="Exportar PDF"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white/[0.08] text-text-muted transition-colors hover:bg-red/20 hover:text-white disabled:opacity-50 sm:hidden"
              >
                {exportando ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileDown className="h-4 w-4" />}
              </button>
              <button
                onClick={handleImagen}
                disabled={generandoImg || resumen.loading}
                aria-label="Generar imagen"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white/[0.08] text-text-muted transition-colors hover:bg-red/20 hover:text-white disabled:opacity-50 sm:hidden"
              >
                {generandoImg ? <Loader2 className="h-4 w-4 animate-spin" /> : <Share2 className="h-4 w-4" />}
              </button>
            </div>
          </div>
          {/* Desktop export buttons */}
          <div className="hidden shrink-0 gap-3 sm:flex">
            <button
              onClick={handleExportar}
              disabled={exportando || resumen.loading}
              aria-label="Exportar PDF"
              className="group relative flex shrink-0 flex-col items-center justify-center gap-3 rounded-2xl border border-border bg-white/[0.03] px-6 py-6 text-center transition-all duration-300 hover:-translate-y-1 hover:border-red/50 hover:bg-red/10 disabled:opacity-60 disabled:hover:translate-y-0"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-red-bright to-red-dark text-white shadow-lg shadow-red/30 transition-transform duration-300 group-hover:scale-110">
                {exportando ? <Loader2 className="h-5 w-5 animate-spin" /> : <FileDown className="h-5 w-5" />}
              </span>
              <span>
                <span className="block text-xs font-semibold">PDF</span>
                <span className="mt-0.5 block text-[10px] text-text-muted">
                  {exportando ? 'Generando...' : 'Resumen completo'}
                </span>
              </span>
            </button>
            <button
              onClick={handleImagen}
              disabled={generandoImg || resumen.loading}
              aria-label="Generar imagen para compartir"
              className="group relative flex shrink-0 flex-col items-center justify-center gap-3 rounded-2xl border border-border bg-white/[0.03] px-6 py-6 text-center transition-all duration-300 hover:-translate-y-1 hover:border-red/50 hover:bg-red/10 disabled:opacity-60 disabled:hover:translate-y-0"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-red-bright to-red-dark text-white shadow-lg shadow-red/30 transition-transform duration-300 group-hover:scale-110">
                {generandoImg ? <Loader2 className="h-5 w-5 animate-spin" /> : <Share2 className="h-5 w-5" />}
              </span>
              <span>
                <span className="block text-xs font-semibold">Imagen</span>
                <span className="mt-0.5 block text-[10px] text-text-muted">
                  {generandoImg ? 'Generando...' : 'Compartir resumen'}
                </span>
              </span>
            </button>
          </div>
        </div>
      </motion.div>

      {/* Contador de relación */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.15, ease: easeOut }}
        className="glass mb-8 overflow-hidden rounded-2xl px-6 py-6 text-center"
      >
        <div className="mb-2 flex items-center justify-center gap-2 text-red-bright">
          <Heart className="h-3.5 w-3.5" fill="currentColor" />
          <span className="text-xs font-semibold uppercase tracking-[0.2em]">Juntos desde el 14 de mayo</span>
        </div>
        <div className="flex items-center justify-center gap-4 sm:gap-8">
          {[
            { valor: contador.dias, label: 'días' },
            { valor: contador.horas, label: 'horas' },
            { valor: contador.minutos, label: 'min' },
            { valor: contador.segundos, label: 'seg' },
          ].map(({ valor, label }) => (
            <div key={label} className="flex flex-col items-center">
              <span className="font-display text-3xl font-bold tabular-nums sm:text-4xl">{valor}</span>
              <span className="text-[11px] text-text-muted">{label}</span>
            </div>
          ))}
        </div>
      </motion.div>

      <Hoy />

      <MeIgnoras />

      {/* Cards */}
      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 gap-5 sm:grid-cols-3"
      >
        <motion.div variants={item}>
          <GlassCard as="article" className="flex h-full flex-col p-6">
            <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-red/15">
              <Mail className="h-4 w-4 text-red-bright" />
            </div>
            <h3 className="font-display text-lg font-medium">Último mensaje</h3>
            <p className="mt-2 line-clamp-3 flex-1 text-sm text-text-muted">
              {ultimoMensaje?.contenido ?? 'Todavía no hay mensajes.'}
            </p>
            <div className="mt-5 h-px bg-border" />
            <Link to="/mensajes" className="mt-4 inline-flex items-center gap-1 text-sm text-red-bright hover:gap-2 transition-all">
              Ver más <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </GlassCard>
        </motion.div>

        <motion.div variants={item}>
          <GlassCard as="article" className="flex h-full flex-col p-6">
            <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-red/15">
              <ImageIcon className="h-4 w-4 text-red-bright" />
            </div>
            <h3 className="font-display text-lg font-medium">Última foto</h3>
            {ultimaFoto && (
              <div className="mt-3 aspect-video w-full overflow-hidden rounded-xl">
                <img src={thumbnailUrl(ultimaFoto.url, 500)} alt={ultimaFoto.titulo} loading="lazy" decoding="async" onError={fallbackAOriginal(ultimaFoto.url)} className="h-full w-full object-cover" />
              </div>
            )}
            <div className="mt-5 h-px bg-border" />
            <Link to="/galeria" className="mt-4 inline-flex items-center gap-1 text-sm text-red-bright hover:gap-2 transition-all">
              Ver más <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </GlassCard>
        </motion.div>

        <motion.div variants={item}>
          <GlassCard as="article" className="flex h-full flex-col p-6">
            <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-[#1DB954]/15">
              <Music className="h-4 w-4 text-[#1DB954]" />
            </div>
            <h3 className="font-display text-lg font-medium">Nuestra playlist</h3>
            <p className="mt-2 flex-1 text-sm text-text-muted">
              Todas las canciones que nos acompañan, conectadas en vivo con Spotify.
            </p>
            <div className="mt-5 h-px bg-border" />
            <Link to="/playlist" className="mt-4 inline-flex items-center gap-1 text-sm text-red-bright hover:gap-2 transition-all">
              Ver más <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </GlassCard>
        </motion.div>
      </motion.div>
    </div>
  );
}