import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, X, Unlock, Lock } from 'lucide-react';
import toast from 'react-hot-toast';
import { SectionTitle } from '../components/ui/GlassCard';
import { useLogros } from '../hooks/useLogros';
import { useAuth } from '../context/AuthContext';
import { useConfirm } from '../components/ui/ConfirmProvider';

const EMOJI_OPTIONS = ['🏆', '🎉', '❤️', '✈️', '🎵', '🍕', '💪', '🌟', '🎮', '📸', '🐾', '💍', '🎂', '🏠', '⚡'];

export function Logros() {
  const { logros, apiAvailable, loading, add, unlock, remove } = useLogros();
  const { esAdmin } = useAuth();
  const confirm = useConfirm();
  const [modal, setModal] = useState(false);
  const [titulo, setTitulo] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [icono, setIcono] = useState('🏆');

  const desbloqueados = logros.filter((l) => l.desbloqueado);
  const bloqueados = logros.filter((l) => !l.desbloqueado);

  const handleAdd = async () => {
    if (!titulo.trim()) { toast.error('Ponle un nombre'); return; }
    const ok = await add(titulo.trim(), descripcion.trim(), icono);
    if (ok) { toast.success('Logro creado'); setModal(false); setTitulo(''); setDescripcion(''); setIcono('🏆'); }
    else toast.error('Error');
  };

  const handleDelete = async (id: string, titulo: string) => {
    const ok = await confirm({ message: `¿Eliminar el logro "${titulo}"? No se puede deshacer.` });
    if (!ok) return;
    remove(id).then((eliminado) => eliminado ? toast.success('Eliminado') : toast.error('Error'));
  };

  return (
    <div>
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
        className="mb-10 flex flex-wrap items-start justify-between gap-4">
        <SectionTitle eyebrow="Nuestra historia" title="Logros Desbloqueados" subtitle="Cada momento importante merece su medalla." />
        {apiAvailable && esAdmin && (
          <button onClick={() => setModal(true)}
            className="group relative flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-red-bright to-red-dark text-white shadow-lg shadow-red/30 transition-transform duration-200 hover:scale-110 active:scale-95">
            <Plus className="h-7 w-7 transition-transform duration-200 group-hover:rotate-90" />
          </button>
        )}
      </motion.div>

      {logros.length === 0 && !loading && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          className="glass rounded-2xl p-10 text-center text-sm text-text-muted">
          No hay logros todavía. El admin puede crear el primero.
        </motion.div>
      )}

      {/* Desbloqueados */}
      {desbloqueados.length > 0 && (
        <div className="mb-10">
          <h3 className="mb-5 text-xs font-semibold uppercase tracking-[0.15em] text-text-muted/60">Desbloqueados</h3>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {desbloqueados.map((logro, i) => (
              <motion.div key={logro.id}
                initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.08, type: 'spring', stiffness: 200 }}
                className="glass group relative overflow-hidden rounded-2xl border-yellow-500/20 p-6 text-center">
                <div className="relative mx-auto mb-3 flex h-16 w-16 items-center justify-center">
                  <div className="absolute inset-0 animate-pulse rounded-full bg-yellow-500/10" />
                  <span className="relative text-4xl">{logro.icono}</span>
                </div>
                <h4 className="font-display text-base font-semibold">{logro.titulo}</h4>
                {logro.descripcion && <p className="mt-1 text-xs text-text-muted">{logro.descripcion}</p>}
                {logro.fecha_desbloqueo && (
                  <p className="mt-3 text-[10px] text-yellow-500/60">
                    {new Date(logro.fecha_desbloqueo).toLocaleDateString('es-CO', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </p>
                )}
                {esAdmin && (
                  <button onClick={() => handleDelete(logro.id, logro.titulo)}
                    className="absolute right-2 top-2 rounded-full bg-black/50 p-1.5 text-white opacity-0 transition-opacity group-hover:opacity-100 hover:bg-red">
                    <Trash2 className="h-3 w-3" />
                  </button>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Bloqueados */}
      {bloqueados.length > 0 && (
        <div>
          <h3 className="mb-5 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.15em] text-text-muted/60">
            <Lock className="h-3 w-3" /> Por desbloquear
          </h3>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {bloqueados.map((logro) => (
              <motion.div key={logro.id} layout
                className="glass group relative overflow-hidden rounded-2xl p-6 text-center opacity-50">
                <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-white/[0.03]">
                  <span className="text-3xl grayscale">{logro.icono}</span>
                </div>
                <h4 className="font-display text-base font-semibold">{logro.titulo}</h4>
                {logro.descripcion && <p className="mt-1 text-xs text-text-muted">{logro.descripcion}</p>}
                {esAdmin && (
                  <div className="mt-3 flex items-center justify-center gap-2">
                    <button onClick={() => unlock(logro.id).then((ok) => ok ? toast.success('¡Logro desbloqueado! 🎉') : toast.error('No se pudo desbloquear'))}
                      className="flex items-center gap-1.5 rounded-lg bg-yellow-500/20 px-3 py-1.5 text-xs text-yellow-400 transition-colors hover:bg-yellow-500/30">
                      <Unlock className="h-3 w-3" /> Desbloquear
                    </button>
                    <button onClick={() => handleDelete(logro.id, logro.titulo)}
                      className="rounded-lg bg-white/[0.06] px-2 py-1.5 text-xs text-text-muted hover:bg-red/20 hover:text-red-bright">
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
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
                <h3 className="font-display text-lg font-medium">Nuevo logro</h3>
                <button onClick={() => setModal(false)} className="text-text-muted hover:text-white"><X className="h-5 w-5" /></button>
              </div>
              <div>
                <p className="mb-2 text-xs text-text-muted">Icono</p>
                <div className="flex flex-wrap gap-2">
                  {EMOJI_OPTIONS.map((e) => (
                    <button key={e} onClick={() => setIcono(e)}
                      className={`flex h-10 w-10 items-center justify-center rounded-lg text-xl transition-all ${icono === e ? 'scale-125 bg-white/10 ring-2 ring-yellow-500' : 'bg-white/[0.03] hover:bg-white/[0.06]'}`}>
                      {e}
                    </button>
                  ))}
                </div>
              </div>
              <input type="text" value={titulo} onChange={(e) => setTitulo(e.target.value)} placeholder="Nombre del logro *"
                className="w-full rounded-xl border border-border bg-panel/70 px-4 py-3 text-sm text-white placeholder:text-text-muted focus:border-red/60 focus:outline-none" />
              <input type="text" value={descripcion} onChange={(e) => setDescripcion(e.target.value)} placeholder="Descripción (opcional)"
                className="w-full rounded-xl border border-border bg-panel/70 px-4 py-3 text-sm text-white placeholder:text-text-muted focus:border-red/60 focus:outline-none" />
              <button onClick={handleAdd}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-red-dark to-red px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-red/20 transition-transform hover:-translate-y-0.5">
                Crear logro
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
