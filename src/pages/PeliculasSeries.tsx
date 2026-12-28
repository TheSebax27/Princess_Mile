import { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, Star, Eye, EyeOff, X, Loader2, Film, Tv } from 'lucide-react';
import toast from 'react-hot-toast';
import { SectionTitle } from '../components/ui/GlassCard';
import { usePelis } from '../hooks/usePelis';
import { useAuth } from '../context/AuthContext';
import { useConfirm } from '../components/ui/ConfirmProvider';
import { thumbnailUrl, fallbackAOriginal } from '../lib/image';

function Stars({ value, onChange }: { value: number | null; onChange?: (v: number) => void }) {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((n) => (
        <button key={n} onClick={() => onChange?.(n)} disabled={!onChange}
          className={`transition-colors ${n <= (value ?? 0) ? 'text-yellow-400' : 'text-white/15'} ${onChange ? 'hover:text-yellow-300 cursor-pointer' : 'cursor-default'}`}>
          <Star className="h-4 w-4" fill={n <= (value ?? 0) ? 'currentColor' : 'none'} />
        </button>
      ))}
    </div>
  );
}

export function PeliculasSeries() {
  const { pelis, apiAvailable, uploading, add, update, remove } = usePelis();
  const { puedeEditar } = useAuth();
  const confirm = useConfirm();
  const [modal, setModal] = useState(false);
  const [titulo, setTitulo] = useState('');
  const [tipo, setTipo] = useState<'pelicula' | 'serie'>('pelicula');
  const [poster, setPoster] = useState<File | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const vistas = pelis.filter((p) => p.vista);
  const porVer = pelis.filter((p) => !p.vista);

  const handleAdd = async () => {
    if (!titulo.trim()) { toast.error('Escribe un título'); return; }
    try {
      await add(titulo.trim(), tipo, poster ?? undefined);
      toast.success('Agregada'); setModal(false); setTitulo(''); setPoster(null);
    } catch (err) { toast.error(err instanceof Error ? err.message : 'Error'); }
  };

  const calificar = (id: string, campo: 'rating_el' | 'rating_ella', valor: number) => {
    const cambio = campo === 'rating_el' ? { rating_el: valor } : { rating_ella: valor };
    update(id, cambio).then((ok) => { if (!ok) toast.error('No se pudo guardar la calificación'); });
  };

  const handleDelete = async (id: string, titulo: string) => {
    const ok = await confirm({ message: `¿Eliminar "${titulo}"? No se puede deshacer.` });
    if (!ok) return;
    remove(id).then((eliminado) => eliminado ? toast.success('Eliminada') : toast.error('Error'));
  };

  return (
    <div>
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
        className="mb-10 flex flex-wrap items-start justify-between gap-4">
        <SectionTitle eyebrow="Maratón juntos" title="Películas y Series" subtitle="Lo que hemos visto y lo que nos falta." />
        {apiAvailable && puedeEditar && (
          <button onClick={() => setModal(true)} disabled={uploading}
            className="group relative flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-red-bright to-red-dark text-white shadow-lg shadow-red/30 transition-transform duration-200 hover:scale-110 active:scale-95 disabled:opacity-60">
            {uploading ? <Loader2 className="h-6 w-6 animate-spin" /> : <Plus className="h-7 w-7 transition-transform duration-200 group-hover:rotate-90" />}
          </button>
        )}
      </motion.div>

      {pelis.length === 0 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          className="glass rounded-2xl p-10 text-center text-sm text-text-muted">
          No hay películas o series todavía.
        </motion.div>
      )}

      {/* Por ver */}
      {porVer.length > 0 && (
        <div className="mb-8">
          <h3 className="mb-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.15em] text-text-muted/60">
            <EyeOff className="h-3.5 w-3.5" /> Por ver
          </h3>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {porVer.map((p) => (
              <motion.div key={p.id} layout className="glass group relative overflow-hidden rounded-2xl">
                {p.poster_url && (
                  <div className="h-44 overflow-hidden">
                    <img src={thumbnailUrl(p.poster_url, 400)} alt={p.titulo} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" loading="lazy" onError={fallbackAOriginal(p.poster_url)} />
                  </div>
                )}
                <div className="p-4">
                  <div className="mb-1 flex items-center gap-2">
                    {p.tipo === 'serie' ? <Tv className="h-3.5 w-3.5 text-blue-400" /> : <Film className="h-3.5 w-3.5 text-purple-400" />}
                    <span className="text-[10px] uppercase tracking-wider text-text-muted">{p.tipo === 'serie' ? 'Serie' : 'Película'}</span>
                  </div>
                  <h4 className="font-display text-sm font-semibold">{p.titulo}</h4>
                  {puedeEditar && (
                    <button onClick={() => update(p.id, { vista: true }).then((ok) => ok ? toast.success('¡Vista!') : toast.error('Error'))}
                      className="mt-3 flex items-center gap-1.5 rounded-lg bg-white/[0.06] px-3 py-1.5 text-xs text-text-muted transition-colors hover:bg-green-500/20 hover:text-green-400">
                      <Eye className="h-3 w-3" /> Marcar como vista
                    </button>
                  )}
                </div>
                {puedeEditar && (
                  <button onClick={() => handleDelete(p.id, p.titulo)}
                    className="absolute right-2 top-2 rounded-full bg-black/70 p-1.5 text-white opacity-0 transition-opacity group-hover:opacity-100 hover:bg-red">
                    <Trash2 className="h-3 w-3" />
                  </button>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Vistas */}
      {vistas.length > 0 && (
        <div>
          <h3 className="mb-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.15em] text-text-muted/60">
            <Eye className="h-3.5 w-3.5 text-green-400" /> Ya vimos
          </h3>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {vistas.map((p) => (
              <motion.div key={p.id} layout className="glass group relative overflow-hidden rounded-2xl">
                {p.poster_url && (
                  <div className="h-44 overflow-hidden">
                    <img src={thumbnailUrl(p.poster_url, 400)} alt={p.titulo} className="h-full w-full object-cover opacity-80" loading="lazy" onError={fallbackAOriginal(p.poster_url)} />
                  </div>
                )}
                <div className="p-4">
                  <div className="mb-1 flex items-center gap-2">
                    {p.tipo === 'serie' ? <Tv className="h-3.5 w-3.5 text-blue-400" /> : <Film className="h-3.5 w-3.5 text-purple-400" />}
                    <span className="text-[10px] uppercase tracking-wider text-text-muted">{p.tipo === 'serie' ? 'Serie' : 'Película'}</span>
                  </div>
                  <h4 className="font-display text-sm font-semibold">{p.titulo}</h4>
                  <div className="mt-2 flex items-center gap-4">
                    <div>
                      <span className="text-[10px] text-text-muted">Él</span>
                      <Stars value={p.rating_el} onChange={puedeEditar ? (v) => calificar(p.id, 'rating_el', v) : undefined} />
                    </div>
                    <div>
                      <span className="text-[10px] text-text-muted">Ella</span>
                      <Stars value={p.rating_ella} onChange={puedeEditar ? (v) => calificar(p.id, 'rating_ella', v) : undefined} />
                    </div>
                  </div>
                  {p.comentario && <p className="mt-2 text-xs italic text-text-muted">"{p.comentario}"</p>}
                  {puedeEditar && !p.comentario && (
                    <button onClick={() => {
                      const c = prompt('Comentario sobre esta peli/serie:');
                      if (c) update(p.id, { comentario: c }).then((ok) => { if (!ok) toast.error('No se pudo guardar el comentario'); });
                    }} className="mt-2 text-[10px] text-text-muted/50 hover:text-text-muted">+ Agregar comentario</button>
                  )}
                </div>
                {puedeEditar && (
                  <button onClick={() => handleDelete(p.id, p.titulo)}
                    className="absolute right-2 top-2 rounded-full bg-black/70 p-1.5 text-white opacity-0 transition-opacity group-hover:opacity-100 hover:bg-red">
                    <Trash2 className="h-3 w-3" />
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
                <h3 className="font-display text-lg font-medium">Agregar</h3>
                <button onClick={() => setModal(false)} className="text-text-muted hover:text-white"><X className="h-5 w-5" /></button>
              </div>
              <div className="flex gap-2">
                {(['pelicula', 'serie'] as const).map((t) => (
                  <button key={t} onClick={() => setTipo(t)}
                    className={`flex-1 rounded-xl border px-3 py-2.5 text-sm transition-colors ${tipo === t ? 'border-red/60 bg-red/10 text-white' : 'border-border text-text-muted hover:border-red/30'}`}>
                    {t === 'serie' ? 'Serie' : 'Película'}
                  </button>
                ))}
              </div>
              <input type="text" value={titulo} onChange={(e) => setTitulo(e.target.value)} placeholder="Título *"
                className="w-full rounded-xl border border-border bg-panel/70 px-4 py-3 text-sm text-white placeholder:text-text-muted focus:border-red/60 focus:outline-none" />
              <div>
                <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={(e) => setPoster(e.target.files?.[0] ?? null)} />
                <button onClick={() => inputRef.current?.click()}
                  className="w-full rounded-xl border border-dashed border-border py-3 text-center text-sm text-text-muted transition-colors hover:border-red/40 hover:text-white">
                  {poster ? poster.name : 'Póster (opcional)'}
                </button>
              </div>
              <button onClick={handleAdd} disabled={uploading}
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
