import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, Check, X, Camera, ChevronLeft, ChevronRight, MapPin, CalendarDays, Heart, Undo2, BookOpen } from 'lucide-react';
import toast from 'react-hot-toast';
import { SectionTitle } from '../components/ui/GlassCard';
import { useCitas } from '../hooks/useCitas';
import { useAuth } from '../context/AuthContext';
import { useConfirm } from '../components/ui/ConfirmProvider';
import { supabase } from '../lib/supabase';
import { thumbnailUrl, fallbackAOriginal } from '../lib/image';
import type { Cita } from '../types';

const TOTAL_META = 100;

const pageVariants = {
  enter: (dir: number) => ({
    rotateY: dir > 0 ? 90 : -90,
    opacity: 0,
    scale: 0.95,
  }),
  center: {
    rotateY: 0,
    opacity: 1,
    scale: 1,
  },
  exit: (dir: number) => ({
    rotateY: dir > 0 ? -90 : 90,
    opacity: 0,
    scale: 0.95,
  }),
};

const pageTransition = {
  type: 'tween' as const,
  duration: 0.5,
  ease: [0.4, 0, 0.2, 1] as [number, number, number, number],
};

function ProgressBar({ completadas, total }: { completadas: number; total: number }) {
  const pct = Math.min((completadas / total) * 100, 100);
  return (
    <div className="flex items-center gap-3">
      <div className="relative h-2 flex-1 overflow-hidden rounded-full bg-white/[0.06]">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-red-dark to-red-bright"
        />
      </div>
      <span className="shrink-0 font-display text-sm font-bold tabular-nums">{completadas}/{total}</span>
    </div>
  );
}

function BookPage({ cita, puedeEditar, onComplete, onUncomplete, onRemove }: {
  cita: Cita;
  puedeEditar: boolean;
  onComplete: (id: string) => void;
  onUncomplete: (id: string) => void;
  onRemove: (id: string) => void;
}) {
  return (
    <div className="flex h-full flex-col">
      {/* Photo area */}
      <div className="relative aspect-[4/3] w-full shrink-0 overflow-hidden rounded-t-2xl bg-panel-2">
        {cita.foto_url ? (
          <img src={thumbnailUrl(cita.foto_url, 600)} alt={cita.titulo} loading="lazy" decoding="async" onError={fallbackAOriginal(cita.foto_url)} className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <div className="flex flex-col items-center gap-2 text-text-muted/40">
              <Camera className="h-10 w-10" />
              <span className="text-xs">Sin foto</span>
            </div>
          </div>
        )}
        {/* Number badge */}
        <div className="absolute left-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-black/60 backdrop-blur-sm">
          <span className="font-display text-lg font-bold">{cita.numero}</span>
        </div>
        {/* Status badge */}
        {cita.completada && (
          <div className="absolute right-3 top-3 flex items-center gap-1.5 rounded-full bg-green-500/90 px-3 py-1 text-xs font-semibold backdrop-blur-sm">
            <Heart className="h-3 w-3" fill="currentColor" /> Vivida
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <h3 className="font-display text-xl font-semibold leading-tight sm:text-2xl">{cita.titulo}</h3>

        {cita.lugar && (
          <p className="mt-2 flex items-center gap-1.5 text-sm text-red-bright">
            <MapPin className="h-3.5 w-3.5 shrink-0" /> {cita.lugar}
          </p>
        )}

        {cita.fecha && (
          <p className="mt-1.5 flex items-center gap-1.5 text-xs text-text-muted">
            <CalendarDays className="h-3 w-3 shrink-0" />
            {new Date(cita.fecha + 'T12:00:00').toLocaleDateString('es-CO', { day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
        )}

        {cita.descripcion && (
          <p className="mt-3 flex-1 text-sm leading-relaxed text-text-muted">{cita.descripcion}</p>
        )}

        {/* Actions */}
        {puedeEditar && (
          <div className="mt-4 flex items-center gap-2 border-t border-border pt-4">
            {!cita.completada ? (
              <button onClick={() => onComplete(cita.id)}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-green-600 to-green-500 px-3 py-2.5 text-sm font-medium text-white transition-transform hover:-translate-y-0.5">
                <Check className="h-4 w-4" /> Marcar como vivida
              </button>
            ) : (
              <button onClick={() => onUncomplete(cita.id)}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-border px-3 py-2.5 text-sm text-text-muted transition-colors hover:border-yellow-500/50 hover:text-yellow-400">
                <Undo2 className="h-4 w-4" /> Desmarcar
              </button>
            )}
            <button onClick={() => onRemove(cita.id)}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border text-text-muted transition-colors hover:border-red/50 hover:text-red-bright">
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export function Citas100() {
  const { citas, apiAvailable, loading, add, complete, uncomplete, remove } = useCitas();
  const { puedeEditar } = useAuth();
  const confirm = useConfirm();
  const [page, setPage] = useState(0);
  const [direction, setDirection] = useState(0);
  const [modalAdd, setModalAdd] = useState(false);
  const [modalComplete, setModalComplete] = useState<string | null>(null);
  const [titulo, setTitulo] = useState('');
  const [lugar, setLugar] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [fecha, setFecha] = useState('');
  const [uploading, setUploading] = useState(false);
  const addFileRef = useRef<HTMLInputElement>(null);
  const [addPhoto, setAddPhoto] = useState<File | null>(null);

  const completadas = citas.filter(c => c.completada).length;
  const currentCita = citas[page];

  const goTo = (idx: number) => {
    if (idx < 0 || idx >= citas.length) return;
    setDirection(idx > page ? 1 : -1);
    setPage(idx);
  };

  const handleAdd = async () => {
    if (!titulo.trim()) { toast.error('Escribe un nombre para la cita'); return; }
    if (!lugar.trim()) { toast.error('Escribe el lugar'); return; }

    let foto_url: string | null = null;
    if (addPhoto && supabase) {
      setUploading(true);
      const ext = addPhoto.name.split('.').pop() || 'jpg';
      const path = `citas/${crypto.randomUUID()}.${ext}`;
      const { error } = await supabase.storage.from('galeria-fotos').upload(path, addPhoto, { cacheControl: '3600' });
      if (!error) {
        const { data } = supabase.storage.from('galeria-fotos').getPublicUrl(path);
        foto_url = data.publicUrl;
      } else {
        toast.error('No se pudo subir la foto, se guardará la cita sin ella');
      }
      setUploading(false);
    }

    const ok = await add(titulo.trim(), lugar.trim(), descripcion.trim(), foto_url);
    if (ok) {
      toast.success('Cita agregada');
      setModalAdd(false);
      setTitulo(''); setLugar(''); setDescripcion(''); setAddPhoto(null);
      setPage(citas.length);
    } else toast.error('Error al agregar');
  };

  const handleComplete = useCallback(async () => {
    if (!modalComplete || !fecha) { toast.error('Elige la fecha'); return; }
    const ok = await complete(modalComplete, fecha);
    if (ok) { toast.success('Cita completada'); setModalComplete(null); setFecha(''); }
    else toast.error('Error');
  }, [modalComplete, fecha, complete]);

  const handleRemove = async (id: string) => {
    const cita = citas.find((c) => c.id === id);
    const confirmado = await confirm({ message: `¿Eliminar la cita "${cita?.titulo ?? ''}"? No se puede deshacer.` });
    if (!confirmado) return;
    const ok = await remove(id);
    if (ok) {
      toast.success('Cita eliminada');
      if (page >= citas.length - 1 && page > 0) setPage(page - 1);
    } else toast.error('Error');
  };

  const handleUncomplete = async (id: string) => {
    const ok = await uncomplete(id);
    if (ok) toast.success('Desmarcada');
    else toast.error('Error');
  };

  // Swipe support
  const touchStart = useRef<number | null>(null);
  const handleTouchStart = (e: React.TouchEvent) => { touchStart.current = e.touches[0].clientX; };
  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStart.current === null) return;
    const diff = e.changedTouches[0].clientX - touchStart.current;
    if (Math.abs(diff) > 60) {
      if (diff < 0 && page < citas.length - 1) goTo(page + 1);
      if (diff > 0 && page > 0) goTo(page - 1);
    }
    touchStart.current = null;
  };

  return (
    <div>
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
        className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <SectionTitle eyebrow="Nuestra meta" title="100 Citas Juntos" subtitle="Cada momento cuenta. Vamos por las 100." />
        {apiAvailable && puedeEditar && (
          <button onClick={() => setModalAdd(true)}
            className="group relative flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-red-bright to-red-dark text-white shadow-lg shadow-red/30 transition-transform duration-200 hover:scale-110 active:scale-95">
            <Plus className="h-7 w-7 transition-transform duration-200 group-hover:rotate-90" />
          </button>
        )}
      </motion.div>

      {/* Progress bar */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}
        className="mb-6">
        <ProgressBar completadas={completadas} total={TOTAL_META} />
      </motion.div>

      {/* Book */}
      {citas.length === 0 && !loading && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          className="glass flex flex-col items-center gap-4 rounded-2xl p-10 text-center">
          <BookOpen className="h-12 w-12 text-text-muted/30" />
          <p className="text-sm text-text-muted">El libro esta vacio. Agrega la primera cita.</p>
        </motion.div>
      )}

      {citas.length > 0 && (
        <div className="relative mx-auto max-w-lg" style={{ perspective: '1200px' }}>
          {/* Page container */}
          <div className="relative overflow-hidden rounded-2xl border border-border bg-panel/80 shadow-2xl shadow-black/40 backdrop-blur-xl"
            onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd}>

            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={page}
                custom={direction}
                variants={pageVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={pageTransition}
                style={{ transformStyle: 'preserve-3d' }}
              >
                {currentCita && (
                  <BookPage
                    cita={currentCita}
                    puedeEditar={puedeEditar}
                    onComplete={(id) => { setModalComplete(id); setFecha(new Date().toISOString().slice(0, 10)); }}
                    onUncomplete={handleUncomplete}
                    onRemove={handleRemove}
                  />
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Navigation */}
          <div className="mt-4 flex items-center justify-between">
            <button onClick={() => goTo(page - 1)} disabled={page === 0}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-border text-text-muted transition-colors hover:border-red/40 hover:text-white disabled:opacity-30 disabled:hover:border-border disabled:hover:text-text-muted">
              <ChevronLeft className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-1.5">
              {citas.map((_, i) => (
                <button key={i} onClick={() => goTo(i)}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    i === page ? 'w-6 bg-red-bright' : 'w-2 bg-white/[0.15] hover:bg-white/[0.3]'
                  }`} />
              ))}
            </div>

            <button onClick={() => goTo(page + 1)} disabled={page >= citas.length - 1}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-border text-text-muted transition-colors hover:border-red/40 hover:text-white disabled:opacity-30 disabled:hover:border-border disabled:hover:text-text-muted">
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>

          {/* Page number */}
          <p className="mt-2 text-center text-xs text-text-muted">
            Cita {page + 1} de {citas.length}
          </p>
        </div>
      )}

      {/* Modal agregar */}
      <AnimatePresence>
        {modalAdd && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4" onClick={() => setModalAdd(false)}>
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
              onClick={e => e.stopPropagation()} className="glass w-full max-w-sm space-y-3 overflow-y-auto rounded-2xl p-6" style={{ maxHeight: '90vh' }}>
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-medium">Nueva cita</h3>
                <button onClick={() => setModalAdd(false)} className="text-text-muted hover:text-white"><X className="h-5 w-5" /></button>
              </div>

              {/* Photo */}
              <input ref={addFileRef} type="file" accept="image/*" className="hidden"
                onChange={e => { if (e.target.files?.[0]) setAddPhoto(e.target.files[0]); }} />
              {addPhoto ? (
                <div className="relative">
                  <img src={URL.createObjectURL(addPhoto)} alt="Preview" className="h-36 w-full rounded-xl object-cover" />
                  <button onClick={() => setAddPhoto(null)}
                    className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-black/70 text-white">
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : (
                <button onClick={() => addFileRef.current?.click()}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-border py-5 text-sm text-text-muted transition-colors hover:border-red/40 hover:text-white">
                  <Camera className="h-4 w-4" /> Foto de la cita (opcional)
                </button>
              )}

              <input type="text" value={titulo} onChange={e => setTitulo(e.target.value)} placeholder="Idea de cita"
                className="w-full rounded-xl border border-border bg-panel/70 px-4 py-3 text-sm text-white placeholder:text-text-muted focus:border-red/60 focus:outline-none" />
              <div className="relative">
                <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
                <input type="text" value={lugar} onChange={e => setLugar(e.target.value)} placeholder="Lugar"
                  className="w-full rounded-xl border border-border bg-panel/70 py-3 pl-9 pr-4 text-sm text-white placeholder:text-text-muted focus:border-red/60 focus:outline-none" />
              </div>
              <textarea value={descripcion} onChange={e => setDescripcion(e.target.value)} placeholder="Descripcion (opcional)" rows={2}
                className="w-full resize-none rounded-xl border border-border bg-panel/70 px-4 py-3 text-sm text-white placeholder:text-text-muted focus:border-red/60 focus:outline-none" />
              <button onClick={handleAdd} disabled={uploading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-red-dark to-red px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-red/20 transition-transform hover:-translate-y-0.5 disabled:opacity-60">
                {uploading ? 'Subiendo...' : 'Agregar al libro'}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modal completar */}
      <AnimatePresence>
        {modalComplete && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4" onClick={() => setModalComplete(null)}>
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
              onClick={e => e.stopPropagation()} className="glass w-full max-w-sm space-y-4 rounded-2xl p-6">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-medium">Completar cita</h3>
                <button onClick={() => setModalComplete(null)} className="text-text-muted hover:text-white"><X className="h-5 w-5" /></button>
              </div>
              <div>
                <label className="mb-1 block text-xs text-text-muted">Fecha en que la vivieron</label>
                <input type="date" value={fecha} onChange={e => setFecha(e.target.value)}
                  className="w-full rounded-xl border border-border bg-panel/70 px-4 py-3 text-sm text-white focus:border-red/60 focus:outline-none" />
              </div>
              <button onClick={handleComplete}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-green-600 to-green-500 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-green-500/20 transition-transform hover:-translate-y-0.5">
                <Heart className="h-4 w-4" /> Marcar como vivida
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
