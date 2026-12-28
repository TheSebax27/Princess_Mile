import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, Check, Star, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { SectionTitle } from '../components/ui/GlassCard';
import { useDeseos } from '../hooks/useDeseos';
import { useAuth } from '../context/AuthContext';
import { useConfirm } from '../components/ui/ConfirmProvider';

export function LibroDeseos() {
  const { deseos, apiAvailable, loading, add, toggle, remove } = useDeseos();
  const { puedeEditar } = useAuth();
  const confirm = useConfirm();
  const [nuevo, setNuevo] = useState('');
  const [agregando, setAgregando] = useState(false);

  const handleAdd = async () => {
    if (!nuevo.trim()) return;
    setAgregando(true);
    const ok = await add(nuevo.trim());
    if (ok) { toast.success('Deseo agregado'); setNuevo(''); }
    else toast.error('No se pudo agregar');
    setAgregando(false);
  };

  const handleDelete = async (id: string, texto: string) => {
    const ok = await confirm({ message: `¿Eliminar el deseo "${texto}"? No se puede deshacer.` });
    if (!ok) return;
    remove(id).then((eliminado) => eliminado ? toast.success('Eliminado') : toast.error('Error'));
  };

  const pendientes = deseos.filter(d => !d.cumplido);
  const cumplidos = deseos.filter(d => d.cumplido);

  return (
    <div>
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
        className="mb-8">
        <SectionTitle eyebrow="Sueños" title="Libro de Deseos" subtitle="Todo lo que queremos vivir juntos." />
      </motion.div>

      {/* Input para agregar */}
      {apiAvailable && puedeEditar && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="glass mb-8 flex items-center gap-3 rounded-2xl p-4">
          <Star className="h-5 w-5 shrink-0 text-red-bright" />
          <input type="text" value={nuevo} onChange={e => setNuevo(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleAdd()}
            placeholder="Escribe un nuevo deseo..."
            className="flex-1 bg-transparent text-sm text-white placeholder:text-text-muted focus:outline-none" />
          <button onClick={handleAdd} disabled={agregando || !nuevo.trim()}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-red-bright to-red-dark text-white shadow-lg shadow-red/30 transition-transform hover:scale-110 active:scale-95 disabled:opacity-40">
            {agregando ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-5 w-5" />}
          </button>
        </motion.div>
      )}

      {loading && <p className="text-center text-sm text-text-muted">Cargando...</p>}

      {!loading && deseos.length === 0 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          className="glass rounded-2xl p-10 text-center text-sm text-text-muted">
          Todavía no hay deseos. Agrega el primero arriba.
        </motion.div>
      )}

      {/* Pendientes */}
      {pendientes.length > 0 && (
        <div className="mb-8 space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-widest text-text-muted">Por cumplir</h3>
          <AnimatePresence>
            {pendientes.map((d, i) => (
              <motion.div key={d.id}
                initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 12 }}
                transition={{ delay: i * 0.04, duration: 0.35 }}
                className="glass group flex items-center gap-4 rounded-xl px-5 py-4">
                {puedeEditar ? (
                  <button onClick={() => toggle(d.id, true).then(ok => ok ? toast.success('Cumplido') : toast.error('Error'))}
                    className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 border-red/40 text-transparent transition-colors hover:border-red hover:bg-red/20 hover:text-red-bright">
                    <Check className="h-3.5 w-3.5" />
                  </button>
                ) : (
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 border-border" />
                )}
                <span className="flex-1 text-sm">{d.texto}</span>
                {puedeEditar && (
                  <button onClick={() => handleDelete(d.id, d.texto)}
                    className="text-text-muted opacity-0 transition-opacity group-hover:opacity-100 hover:text-red-bright">
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Cumplidos */}
      {cumplidos.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-widest text-text-muted">
            Cumplidos ({cumplidos.length})
          </h3>
          <AnimatePresence>
            {cumplidos.map((d, i) => (
              <motion.div key={d.id}
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                transition={{ delay: i * 0.04 }}
                className="glass group flex items-center gap-4 rounded-xl px-5 py-4 opacity-60">
                {puedeEditar ? (
                  <button onClick={() => toggle(d.id, false).then(ok => { if (!ok) toast.error('Error'); })}
                    className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-red/20 text-red-bright">
                    <Check className="h-3.5 w-3.5" />
                  </button>
                ) : (
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-red/20 text-red-bright">
                    <Check className="h-3.5 w-3.5" />
                  </span>
                )}
                <span className="flex-1 text-sm line-through">{d.texto}</span>
                {puedeEditar && (
                  <button onClick={() => handleDelete(d.id, d.texto)}
                    className="text-text-muted opacity-0 transition-opacity group-hover:opacity-100 hover:text-red-bright">
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
