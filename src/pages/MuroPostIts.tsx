import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { SectionTitle } from '../components/ui/GlassCard';
import { usePostIts } from '../hooks/usePostIts';
import { useTypingIndicator } from '../hooks/useTypingIndicator';
import { useAuth } from '../context/AuthContext';
import { useConfirm } from '../components/ui/ConfirmProvider';

const NOTE_COLORS: { hex: string; label: string }[] = [
  { hex: '#fef08a', label: 'Amarillo' },
  { hex: '#fca5a5', label: 'Rosa' },
  { hex: '#93c5fd', label: 'Azul' },
  { hex: '#86efac', label: 'Verde' },
  { hex: '#c4b5fd', label: 'Morado' },
  { hex: '#fdba74', label: 'Naranja' },
];

export function MuroPostIts() {
  const { postits, apiAvailable, add, remove } = usePostIts();
  const { puedeEditar, nombre } = useAuth();
  const { escribiendo, notificarEscribiendo } = useTypingIndicator('postits');
  const confirm = useConfirm();
  const [modal, setModal] = useState(false);
  const [texto, setTexto] = useState('');
  const [color, setColor] = useState(NOTE_COLORS[0].hex);

  const handleAdd = async () => {
    if (!texto.trim()) { toast.error('Escribe algo'); return; }
    const ok = await add(texto.trim(), nombre || 'Anónimo', color);
    if (ok) { toast.success('Nota pegada'); setModal(false); setTexto(''); }
    else toast.error('Error');
  };

  const handleDelete = async (id: string) => {
    const ok = await confirm({ message: '¿Quitar esta nota del muro? No se puede deshacer.' });
    if (!ok) return;
    remove(id).then((eliminado) => eliminado ? toast.success('Nota quitada') : toast.error('Error'));
  };

  return (
    <div>
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
        className="mb-10 flex flex-wrap items-start justify-between gap-4">
        <SectionTitle eyebrow="Notas con amor" title="Muro de Post-its" subtitle="Pegá notas, mensajes y recuerdos." />
        <div className="flex items-center gap-3">
          {escribiendo.length > 0 && (
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-xs italic text-text-muted">
              {escribiendo.join(', ')} {escribiendo.length === 1 ? 'está' : 'están'} escribiendo
              <span className="inline-flex w-4 justify-start">
                <span className="animate-pulse">...</span>
              </span>
            </motion.p>
          )}
          {apiAvailable && puedeEditar && (
            <button onClick={() => setModal(true)}
              className="group relative flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-red-bright to-red-dark text-white shadow-lg shadow-red/30 transition-transform duration-200 hover:scale-110 active:scale-95">
              <Plus className="h-7 w-7 transition-transform duration-200 group-hover:rotate-90" />
            </button>
          )}
        </div>
      </motion.div>

      {postits.length === 0 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          className="glass rounded-2xl p-10 text-center text-sm text-text-muted">
          El muro está vacío. Pega la primera nota.
        </motion.div>
      )}

      {/* Board — grid on mobile, absolute on desktop */}
      <div className="hidden sm:block">
        <div className="relative min-h-[500px] overflow-hidden rounded-3xl border border-border bg-white/[0.02] p-4">
          {postits.map((note, i) => {
            const rotation = ((i * 7 + 3) % 11) - 5;
            return (
              <motion.div
                key={note.id}
                initial={{ opacity: 0, scale: 0.5, rotate: rotation * 2 }}
                animate={{ opacity: 1, scale: 1, rotate: rotation }}
                transition={{ delay: i * 0.05, type: 'spring', stiffness: 200 }}
                style={{
                  left: `${Math.min(note.pos_x, 75)}%`,
                  top: `${Math.min(note.pos_y, 70)}%`,
                  backgroundColor: note.color,
                }}
                className="group absolute w-48 cursor-default rounded-sm p-4 shadow-lg transition-shadow hover:shadow-2xl"
              >
                <div className="absolute -top-2 left-1/2 h-4 w-4 -translate-x-1/2 rounded-full bg-gray-700 shadow-md" />
                <p className="whitespace-pre-wrap text-sm font-medium leading-relaxed text-gray-800">{note.texto}</p>
                <p className="mt-3 text-[10px] font-medium text-gray-500">— {note.autor}</p>
                {puedeEditar && (
                  <button onClick={() => handleDelete(note.id)}
                    className="absolute -right-1 -top-1 flex h-6 w-6 items-center justify-center rounded-full bg-black/70 text-white opacity-0 transition-opacity group-hover:opacity-100 hover:bg-red">
                    <Trash2 className="h-3 w-3" />
                  </button>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Mobile grid */}
      <div className="grid grid-cols-2 gap-3 sm:hidden">
        {postits.map((note, i) => (
          <motion.div
            key={note.id}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.03 }}
            style={{ backgroundColor: note.color }}
            className="group relative rounded-sm p-3 shadow-lg"
          >
            <div className="absolute -top-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rounded-full bg-gray-700 shadow-md" />
            <p className="whitespace-pre-wrap text-xs font-medium leading-relaxed text-gray-800">{note.texto}</p>
            <p className="mt-2 text-[9px] font-medium text-gray-500">— {note.autor}</p>
            {puedeEditar && (
              <button onClick={() => handleDelete(note.id)}
                className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-black/70 text-white opacity-0 transition-opacity group-hover:opacity-100 hover:bg-red">
                <Trash2 className="h-2.5 w-2.5" />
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
                <h3 className="font-display text-lg font-medium">Nueva nota</h3>
                <button onClick={() => setModal(false)} className="text-text-muted hover:text-white"><X className="h-5 w-5" /></button>
              </div>
              <textarea value={texto} onChange={(e) => { setTexto(e.target.value); notificarEscribiendo(); }} placeholder="Escribe tu nota..." rows={4}
                className="w-full resize-none rounded-xl border border-border bg-panel/70 px-4 py-3 text-sm text-white placeholder:text-text-muted focus:border-red/60 focus:outline-none" />
              <div>
                <p className="mb-2 text-xs text-text-muted">Color</p>
                <div className="flex gap-2">
                  {NOTE_COLORS.map((c) => (
                    <button key={c.hex} onClick={() => setColor(c.hex)}
                      style={{ backgroundColor: c.hex }}
                      className={`h-8 w-8 rounded-full transition-transform ${color === c.hex ? 'scale-125 ring-2 ring-white ring-offset-2 ring-offset-panel' : 'hover:scale-110'}`}
                      title={c.label} />
                  ))}
                </div>
              </div>
              <button onClick={handleAdd}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-red-dark to-red px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-red/20 transition-transform hover:-translate-y-0.5">
                Pegar nota
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
