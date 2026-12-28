import { useRef, useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Plus, Trash2, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { SectionTitle } from '../components/ui/GlassCard';
import { useGallery, thumbnailUrl, type FotoGaleria } from '../hooks/useGallery';
import { fallbackAOriginal } from '../lib/image';
import { useAuth } from '../context/AuthContext';
import { useConfirm } from '../components/ui/ConfirmProvider';

const ROTACIONES = [-3, 2, -2.5, 3, -1.5, 1.5];

function useInView(ref: React.RefObject<HTMLElement | null>, margin = '200px') {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setVisible(true); obs.disconnect(); } },
      { rootMargin: margin },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [ref, margin]);
  return visible;
}

function LazyImg({ src, alt, className }: { src: string; alt: string; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const visible = useInView(ref);
  const [loaded, setLoaded] = useState(false);
  const thumb = thumbnailUrl(src, 400);
  return (
    <div ref={ref} className={`${className ?? ''} relative bg-panel-2`}>
      {visible && (
        <img
          src={thumb}
          alt={alt}
          loading="lazy"
          decoding="async"
          onLoad={() => setLoaded(true)}
          onError={fallbackAOriginal(src)}
          className={`h-full w-full object-cover transition-opacity duration-500 ${loaded ? 'opacity-100' : 'opacity-0'}`}
        />
      )}
    </div>
  );
}

const easeOut: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function Gallery() {
  const { fotos, apiAvailable, uploading, upload, remove } = useGallery();
  const { puedeEditar } = useAuth();
  const confirm = useConfirm();
  const [seleccionada, setSeleccionada] = useState<FotoGaleria | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const handleFiles = useCallback(async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const lista = Array.from(files);
    for (const file of lista) {
      if (!file.type.startsWith('image/')) continue;
      try {
        await upload(file);
        toast.success(`Se agregó "${file.name}"`);
      } catch (err) {
        toast.error(err instanceof Error ? err.message : 'No se pudo subir la foto');
      }
    }
    if (inputRef.current) inputRef.current.value = '';
  }, [upload]);

  const handleDelete = useCallback(async (foto: FotoGaleria) => {
    const ok = await confirm({ message: `¿Eliminar "${foto.titulo}"? No se puede deshacer.` });
    if (!ok) return;
    const eliminado = await remove(foto.id);
    if (eliminado) {
      toast.success('Foto eliminada');
      if (seleccionada?.id === foto.id) setSeleccionada(null);
    } else {
      toast.error('No se pudo eliminar la foto');
    }
  }, [remove, seleccionada, confirm]);

  return (
    <div>
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: easeOut }}
        className="mb-8 flex flex-wrap items-start justify-between gap-4"
      >
        <SectionTitle eyebrow="Recuerdos" title="Galería" subtitle="Momentos que quiero conservar tal cual fueron." />

        {apiAvailable && puedeEditar && (
          <div>
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={(e) => handleFiles(e.target.files)}
            />
            <button
              onClick={() => inputRef.current?.click()}
              disabled={uploading}
              aria-label="Subir foto"
              title="Subir foto"
              className="group relative flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-red-bright to-red-dark text-white shadow-lg shadow-red/30 transition-transform duration-200 hover:scale-110 hover:shadow-red/50 active:scale-95 disabled:opacity-60 disabled:hover:scale-100"
            >
              <span className="absolute inset-0 -z-10 rounded-full bg-red/50 opacity-0 blur-md transition-opacity duration-200 group-hover:opacity-100" />
              {uploading ? (
                <Loader2 className="h-6 w-6 animate-spin" />
              ) : (
                <Plus className="h-7 w-7 transition-transform duration-200 group-hover:rotate-90" />
              )}
              <span className="pointer-events-none absolute -bottom-9 right-0 whitespace-nowrap rounded-lg bg-panel-2 px-2.5 py-1 text-xs text-text-muted opacity-0 shadow-lg transition-opacity duration-150 group-hover:opacity-100">
                Subir foto
              </span>
            </button>
          </div>
        )}
      </motion.div>

      {fotos.length === 0 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          className="glass rounded-2xl p-10 text-center text-sm text-text-muted"
        >
          Todavía no hay fotos aquí. Agrega la primera con el botón de arriba.
        </motion.div>
      )}

      <div className="columns-2 gap-x-6 gap-y-8 sm:columns-3">
        {fotos.map((foto, i) => {
          const rotacion = ROTACIONES[i % ROTACIONES.length];
          return (
            <motion.div
              key={foto.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ delay: (i % 6) * 0.05, duration: 0.4, ease: easeOut }}
              className="group relative mb-6 break-inside-avoid cursor-pointer"
              style={{ transformOrigin: 'center bottom', rotate: `${rotacion}deg` }}
            >
              <button
                onClick={() => setSeleccionada(foto)}
                className="block w-full rounded-[3px] bg-[#fafaf7] p-2.5 shadow-[0_10px_25px_-8px_rgba(0,0,0,0.55)] transition-all duration-300 group-hover:shadow-[0_20px_35px_-10px_rgba(0,0,0,0.65)] group-hover:-translate-y-2 group-hover:scale-[1.03]"
              >
                <span className="block aspect-[4/5] w-full overflow-hidden bg-panel-2">
                  <LazyImg
                    src={foto.url}
                    alt={foto.titulo}
                    className="h-full w-full object-cover"
                  />
                </span>
              </button>
              {foto.puedeEliminar && puedeEditar && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDelete(foto);
                  }}
                  className="absolute right-1 top-1 flex h-8 w-8 items-center justify-center rounded-full bg-black/70 text-white opacity-0 backdrop-blur transition-opacity hover:bg-red group-hover:opacity-100"
                  aria-label="Eliminar foto"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
            </motion.div>
          );
        })}
      </div>

      <AnimatePresence>
        {seleccionada && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
            onClick={() => setSeleccionada(null)}
          >
            <motion.button
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.15 }}
              onClick={() => setSeleccionada(null)}
              className="absolute right-5 top-5 rounded-lg p-2 text-white/70 hover:text-white"
            >
              <X className="h-6 w-6" />
            </motion.button>
            <motion.img
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ duration: 0.3, ease: easeOut }}
              src={seleccionada.url}
              alt={seleccionada.titulo}
              className="max-h-[85vh] max-w-full rounded-xl object-contain shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
