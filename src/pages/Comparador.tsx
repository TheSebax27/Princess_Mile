import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, X, Eye, HelpCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { SectionTitle } from '../components/ui/GlassCard';
import { useComparador } from '../hooks/useComparador';
import { useAuth } from '../context/AuthContext';
import { useConfirm } from '../components/ui/ConfirmProvider';

export function Comparador() {
  const { items, apiAvailable, add, answer, reveal, remove } = useComparador();
  const { puedeEditar, esAdmin } = useAuth();
  const confirm = useConfirm();
  const [modal, setModal] = useState(false);
  const [pregunta, setPregunta] = useState('');

  const handleAdd = async () => {
    if (!pregunta.trim()) { toast.error('Escribe una pregunta'); return; }
    const ok = await add(pregunta.trim());
    if (ok) { toast.success('Pregunta agregada'); setModal(false); setPregunta(''); }
    else toast.error('Error');
  };

  const handleDelete = async (id: string, pregunta: string) => {
    const ok = await confirm({ message: `¿Eliminar la pregunta "${pregunta}"? No se puede deshacer.` });
    if (!ok) return;
    remove(id).then((eliminado) => eliminado ? toast.success('Eliminada') : toast.error('Error'));
  };

  return (
    <div>
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
        className="mb-10 flex flex-wrap items-start justify-between gap-4">
        <SectionTitle eyebrow="¿Nos conocemos?" title="Él vs Ella" subtitle="Responde y descubre qué tan iguales (o diferentes) son." />
        {apiAvailable && esAdmin && (
          <button onClick={() => setModal(true)}
            className="group relative flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-red-bright to-red-dark text-white shadow-lg shadow-red/30 transition-transform duration-200 hover:scale-110 active:scale-95">
            <Plus className="h-7 w-7 transition-transform duration-200 group-hover:rotate-90" />
          </button>
        )}
      </motion.div>

      {items.length === 0 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          className="glass rounded-2xl p-10 text-center text-sm text-text-muted">
          No hay preguntas todavía.
        </motion.div>
      )}

      <div className="space-y-4">
        {items.map((item, i) => (
          <motion.div key={item.id}
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.06, duration: 0.5 }}
            className="glass group relative overflow-hidden rounded-2xl p-5">
            <div className="mb-4 flex items-start gap-3">
              <HelpCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-bright" />
              <h4 className="font-display text-lg font-semibold">{item.pregunta}</h4>
            </div>

            {item.revelado ? (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
                <div className="rounded-xl bg-blue-500/10 p-4 text-center">
                  <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-blue-400">Él</p>
                  <p className="text-sm">{item.respuesta_el || <span className="italic text-text-muted">Sin respuesta</span>}</p>
                </div>
                <div className="rounded-xl bg-pink-500/10 p-4 text-center">
                  <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-pink-400">Ella</p>
                  <p className="text-sm">{item.respuesta_ella || <span className="italic text-text-muted">Sin respuesta</span>}</p>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
                {/* Él */}
                <div className="rounded-xl bg-blue-500/10 p-4">
                  <p className="mb-2 text-center text-[10px] font-semibold uppercase tracking-wider text-blue-400">Él</p>
                  {item.respuesta_el ? (
                    <p className="text-center text-sm text-text-muted">✓ Respondido</p>
                  ) : puedeEditar ? (
                    <input type="text" placeholder="Tu respuesta..."
                      onKeyDown={(e) => {
                        const input = e.target as HTMLInputElement;
                        if (e.key === 'Enter' && input.value.trim()) {
                          const valor = input.value.trim();
                          answer(item.id, 'respuesta_el', valor).then((ok) => { if (!ok) toast.error('No se pudo guardar tu respuesta'); });
                          input.value = '';
                        }
                      }}
                      className="w-full rounded-lg border border-border bg-panel/70 px-3 py-2 text-center text-sm text-white placeholder:text-text-muted focus:border-blue-500/60 focus:outline-none" />
                  ) : (
                    <p className="text-center text-xs text-text-muted/50">Esperando...</p>
                  )}
                </div>
                {/* Ella */}
                <div className="rounded-xl bg-pink-500/10 p-4">
                  <p className="mb-2 text-center text-[10px] font-semibold uppercase tracking-wider text-pink-400">Ella</p>
                  {item.respuesta_ella ? (
                    <p className="text-center text-sm text-text-muted">✓ Respondido</p>
                  ) : puedeEditar ? (
                    <input type="text" placeholder="Tu respuesta..."
                      onKeyDown={(e) => {
                        const input = e.target as HTMLInputElement;
                        if (e.key === 'Enter' && input.value.trim()) {
                          const valor = input.value.trim();
                          answer(item.id, 'respuesta_ella', valor).then((ok) => { if (!ok) toast.error('No se pudo guardar tu respuesta'); });
                          input.value = '';
                        }
                      }}
                      className="w-full rounded-lg border border-border bg-panel/70 px-3 py-2 text-center text-sm text-white placeholder:text-text-muted focus:border-pink-500/60 focus:outline-none" />
                  ) : (
                    <p className="text-center text-xs text-text-muted/50">Esperando...</p>
                  )}
                </div>
              </div>
            )}

            {/* Reveal button */}
            {!item.revelado && item.respuesta_el && item.respuesta_ella && puedeEditar && (
              <button onClick={() => reveal(item.id).then((ok) => ok ? toast.success('¡Revelado!') : toast.error('No se pudo revelar'))}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg transition-transform hover:-translate-y-0.5">
                <Eye className="h-4 w-4" /> Revelar respuestas
              </button>
            )}

            {esAdmin && (
              <button onClick={() => handleDelete(item.id, item.pregunta)}
                className="absolute right-2 top-2 rounded-full bg-black/50 p-1.5 text-white opacity-0 transition-opacity group-hover:opacity-100 hover:bg-red">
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
                <h3 className="font-display text-lg font-medium">Nueva pregunta</h3>
                <button onClick={() => setModal(false)} className="text-text-muted hover:text-white"><X className="h-5 w-5" /></button>
              </div>
              <input type="text" value={pregunta} onChange={(e) => setPregunta(e.target.value)} placeholder="Ej: Pizza favorita, Peor hábito..."
                className="w-full rounded-xl border border-border bg-panel/70 px-4 py-3 text-sm text-white placeholder:text-text-muted focus:border-red/60 focus:outline-none" />
              <button onClick={handleAdd}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-red-dark to-red px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-red/20 transition-transform hover:-translate-y-0.5">
                Agregar
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
