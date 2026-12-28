import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, Check, X, Trophy } from 'lucide-react';
import toast from 'react-hot-toast';
import { SectionTitle } from '../components/ui/GlassCard';
import { useRetos } from '../hooks/useRetos';
import { useAuth } from '../context/AuthContext';
import { useConfirm } from '../components/ui/ConfirmProvider';

export function Retos() {
  const { retos, apiAvailable, loading, add, toggle, remove } = useRetos();
  const { puedeEditar } = useAuth();
  const confirm = useConfirm();
  const [modal, setModal] = useState(false);
  const [titulo, setTitulo] = useState('');
  const [descripcion, setDescripcion] = useState('');

  const pendientes = retos.filter((r) => !r.completado);
  const completados = retos.filter((r) => r.completado);

  const handleAdd = async () => {
    if (!titulo.trim()) { toast.error('Escribe un reto'); return; }
    const ok = await add(titulo.trim(), descripcion.trim());
    if (ok) { toast.success('Reto agregado'); setModal(false); setTitulo(''); setDescripcion(''); }
    else toast.error('Error al agregar');
  };

  const handleDelete = async (id: string, titulo: string) => {
    const ok = await confirm({ message: `¿Eliminar el reto "${titulo}"? No se puede deshacer.` });
    if (!ok) return;
    remove(id).then((eliminado) => eliminado ? toast.success('Eliminado') : toast.error('Error'));
  };

  return (
    <div>
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
        className="mb-10 flex flex-wrap items-start justify-between gap-4">
        <SectionTitle eyebrow="Aventuras juntos" title="Retos de Pareja" subtitle="Desafíos para vivir y disfrutar juntos." />
        {apiAvailable && puedeEditar && (
          <button onClick={() => setModal(true)}
            className="group relative flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-red-bright to-red-dark text-white shadow-lg shadow-red/30 transition-transform duration-200 hover:scale-110 active:scale-95">
            <Plus className="h-7 w-7 transition-transform duration-200 group-hover:rotate-90" />
          </button>
        )}
      </motion.div>

      {retos.length === 0 && !loading && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          className="glass rounded-2xl p-10 text-center text-sm text-text-muted">
          No hay retos todavía. Agrega el primero.
        </motion.div>
      )}

      {/* Pendientes */}
      {pendientes.length > 0 && (
        <div className="mb-8">
          <h3 className="mb-4 text-xs font-semibold uppercase tracking-[0.15em] text-text-muted/60">Por completar</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            {pendientes.map((reto) => (
              <motion.div key={reto.id} layout initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                className="glass group relative overflow-hidden rounded-2xl p-5">
                <div className="mb-2 flex items-start justify-between gap-3">
                  <h4 className="font-display text-lg font-semibold">{reto.titulo}</h4>
                  {puedeEditar && (
                    <button onClick={() => toggle(reto.id, true).then((ok) => ok ? toast.success('¡Reto completado!') : toast.error('Error'))}
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-border text-text-muted transition-colors hover:border-green-500 hover:text-green-400">
                      <Check className="h-4 w-4" />
                    </button>
                  )}
                </div>
                {reto.descripcion && <p className="text-sm text-text-muted">{reto.descripcion}</p>}
                {puedeEditar && (
                  <button onClick={() => handleDelete(reto.id, reto.titulo)}
                    className="absolute right-2 bottom-2 rounded-full bg-black/50 p-1.5 text-white opacity-0 transition-opacity group-hover:opacity-100 hover:bg-red">
                    <Trash2 className="h-3 w-3" />
                  </button>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Completados */}
      {completados.length > 0 && (
        <div>
          <h3 className="mb-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.15em] text-text-muted/60">
            <Trophy className="h-3.5 w-3.5 text-yellow-500" /> Completados
          </h3>
          <div className="grid gap-3 sm:grid-cols-2">
            {completados.map((reto) => (
              <motion.div key={reto.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                className="glass group relative overflow-hidden rounded-2xl border-green-500/20 p-5 opacity-80">
                <div className="mb-1 flex items-start justify-between gap-3">
                  <h4 className="font-display text-base font-semibold line-through decoration-green-500/40">{reto.titulo}</h4>
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-green-500/20 text-green-400">
                    <Check className="h-4 w-4" />
                  </div>
                </div>
                {reto.descripcion && <p className="text-sm text-text-muted line-through decoration-text-muted/30">{reto.descripcion}</p>}
                {reto.fecha_completado && (
                  <p className="mt-2 text-[10px] text-text-muted/50">
                    {new Date(reto.fecha_completado).toLocaleDateString('es-CO', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </p>
                )}
                {puedeEditar && (
                  <button onClick={() => toggle(reto.id, false).then((ok) => { if (!ok) toast.error('Error'); })}
                    className="absolute right-2 bottom-2 rounded-full bg-black/50 p-1.5 text-white opacity-0 transition-opacity group-hover:opacity-100 hover:bg-orange-500"
                    title="Marcar como pendiente">
                    <X className="h-3 w-3" />
                  </button>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Modal */}
      <AnimatePresence>
        {modal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4" onClick={() => setModal(false)}>
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="glass w-full max-w-sm space-y-4 rounded-2xl p-6">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-medium">Nuevo reto</h3>
                <button onClick={() => setModal(false)} className="text-text-muted hover:text-white"><X className="h-5 w-5" /></button>
              </div>
              <input type="text" value={titulo} onChange={(e) => setTitulo(e.target.value)} placeholder="Nombre del reto *"
                className="w-full rounded-xl border border-border bg-panel/70 px-4 py-3 text-sm text-white placeholder:text-text-muted focus:border-red/60 focus:outline-none" />
              <textarea value={descripcion} onChange={(e) => setDescripcion(e.target.value)} placeholder="Descripción (opcional)" rows={3}
                className="w-full resize-none rounded-xl border border-border bg-panel/70 px-4 py-3 text-sm text-white placeholder:text-text-muted focus:border-red/60 focus:outline-none" />
              <button onClick={handleAdd}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-red-dark to-red px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-red/20 transition-transform hover:-translate-y-0.5">
                Guardar
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
