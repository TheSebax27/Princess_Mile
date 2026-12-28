import { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, Play, Pause, Loader2, X, Mic } from 'lucide-react';
import toast from 'react-hot-toast';
import { SectionTitle } from '../components/ui/GlassCard';
import { useVoces } from '../hooks/useVoces';
import { useAuth } from '../context/AuthContext';
import { useConfirm } from '../components/ui/ConfirmProvider';

export function AlbumVoces() {
  const { voces, apiAvailable, uploading, add, remove } = useVoces();
  const { puedeEditar } = useAuth();
  const confirm = useConfirm();
  const [modal, setModal] = useState(false);
  const [titulo, setTitulo] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [playing, setPlaying] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = async () => {
    if (!file) { toast.error('Selecciona un audio'); return; }
    if (!titulo.trim()) { toast.error('Ponle un título'); return; }
    try {
      await add(file, titulo.trim());
      toast.success('Voz agregada');
      setModal(false); setTitulo(''); setFile(null);
    } catch (err) { toast.error(err instanceof Error ? err.message : 'Error'); }
  };

  const togglePlay = (id: string, url: string) => {
    if (playing === id) {
      audioRef.current?.pause();
      setPlaying(null);
      return;
    }
    if (audioRef.current) audioRef.current.pause();
    const audio = new Audio(url);
    audio.onended = () => setPlaying(null);
    audio.play();
    audioRef.current = audio;
    setPlaying(id);
  };

  const formatDate = (d: string) =>
    new Date(d).toLocaleDateString('es-CO', { day: 'numeric', month: 'short', year: 'numeric' });

  const handleDelete = async (id: string, titulo: string) => {
    const ok = await confirm({ message: `¿Eliminar "${titulo}"? No se puede deshacer.` });
    if (!ok) return;
    if (playing === id) { audioRef.current?.pause(); setPlaying(null); }
    remove(id).then((eliminado) => eliminado ? toast.success('Eliminado') : toast.error('Error'));
  };

  return (
    <div>
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
        className="mb-10 flex flex-wrap items-start justify-between gap-4">
        <SectionTitle eyebrow="Nuestra voz" title="Álbum de Voces" subtitle="Mensajes de voz para escuchar cuando quieras." />
        {apiAvailable && puedeEditar && (
          <button onClick={() => setModal(true)} disabled={uploading}
            className="group relative flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-red-bright to-red-dark text-white shadow-lg shadow-red/30 transition-transform duration-200 hover:scale-110 active:scale-95 disabled:opacity-60">
            {uploading ? <Loader2 className="h-6 w-6 animate-spin" /> : <Plus className="h-7 w-7 transition-transform duration-200 group-hover:rotate-90" />}
          </button>
        )}
      </motion.div>

      {voces.length === 0 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          className="glass rounded-2xl p-10 text-center text-sm text-text-muted">
          No hay voces todavía. Graba la primera.
        </motion.div>
      )}

      <div className="space-y-3">
        {voces.map((voz, i) => (
          <motion.div key={voz.id}
            initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05, duration: 0.4 }}
            className="glass group flex items-center gap-4 rounded-2xl p-4">
            <button onClick={() => togglePlay(voz.id, voz.audio_url)}
              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full transition-all duration-300 ${
                playing === voz.id
                  ? 'bg-red text-white shadow-lg shadow-red/40 scale-110'
                  : 'bg-white/[0.06] text-text-muted hover:bg-red/20 hover:text-white'
              }`}>
              {playing === voz.id ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5 ml-0.5" />}
            </button>
            <div className="min-w-0 flex-1">
              <p className="truncate font-display text-sm font-semibold">{voz.titulo}</p>
              <p className="text-[11px] text-text-muted">{formatDate(voz.created_at)}</p>
            </div>
            <Mic className="h-4 w-4 shrink-0 text-red/30" />
            {puedeEditar && (
              <button onClick={() => handleDelete(voz.id, voz.titulo)}
                className="shrink-0 rounded-full bg-black/50 p-1.5 text-white opacity-0 transition-opacity group-hover:opacity-100 hover:bg-red">
                <Trash2 className="h-3 w-3" />
              </button>
            )}
          </motion.div>
        ))}
      </div>

      {/* Modal */}
      <AnimatePresence>
        {modal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4" onClick={() => setModal(false)}>
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="glass w-full max-w-sm space-y-4 rounded-2xl p-6">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-medium">Nueva nota de voz</h3>
                <button onClick={() => setModal(false)} className="text-text-muted hover:text-white"><X className="h-5 w-5" /></button>
              </div>
              <input ref={inputRef} type="file" accept="audio/*" className="hidden" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
              <button onClick={() => inputRef.current?.click()}
                className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border py-6 text-sm text-text-muted transition-colors hover:border-red/40 hover:text-white">
                <Mic className="h-5 w-5" />
                {file ? file.name : 'Seleccionar audio *'}
              </button>
              <input type="text" value={titulo} onChange={(e) => setTitulo(e.target.value)} placeholder="Título del audio *"
                className="w-full rounded-xl border border-border bg-panel/70 px-4 py-3 text-sm text-white placeholder:text-text-muted focus:border-red/60 focus:outline-none" />
              <button onClick={handleSubmit} disabled={uploading || !file}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-red-dark to-red px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-red/20 transition-transform hover:-translate-y-0.5 disabled:opacity-60">
                {uploading && <Loader2 className="h-4 w-4 animate-spin" />} Guardar
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
