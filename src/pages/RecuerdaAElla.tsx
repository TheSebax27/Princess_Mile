import { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, Loader2, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { SectionTitle } from '../components/ui/GlassCard';
import { useRecuerdaAElla } from '../hooks/useRecuerdaAElla';
import { useAuth } from '../context/AuthContext';
import { useConfirm } from '../components/ui/ConfirmProvider';
import { thumbnailUrl, fallbackAOriginal } from '../lib/image';

export function RecuerdaAElla() {
  const { items, apiAvailable, uploading, add, remove } = useRecuerdaAElla();
  const { puedeEditar } = useAuth();
  const confirm = useConfirm();
  const [modal, setModal] = useState(false);
  const [texto, setTexto] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [seleccionada, setSeleccionada] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = (f: File | null) => {
    setFile(f);
    if (f) { const r = new FileReader(); r.onload = () => setPreview(r.result as string); r.readAsDataURL(f); }
    else setPreview(null);
  };

  const handleSubmit = async () => {
    if (!file) { toast.error('Selecciona una imagen'); return; }
    try {
      await add(file, texto.trim());
      toast.success('Agregado');
      setModal(false); setTexto(''); setFile(null); setPreview(null);
    } catch (err) { toast.error(err instanceof Error ? err.message : 'Error al agregar'); }
  };

  const handleDelete = async (id: string) => {
    const ok = await confirm({ message: '¿Eliminar este recuerdo? No se puede deshacer.' });
    if (!ok) return;
    remove(id).then((eliminado) => eliminado ? toast.success('Eliminado') : toast.error('Error'));
  };

  return (
    <div>
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
        className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <SectionTitle eyebrow="Detalles" title="Me Recuerda a Ella" subtitle="Cosas que me hacen pensar en vos." />
        {apiAvailable && puedeEditar && (
          <button onClick={() => setModal(true)} disabled={uploading}
            className="group relative flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-red-bright to-red-dark text-white shadow-lg shadow-red/30 transition-transform duration-200 hover:scale-110 active:scale-95 disabled:opacity-60">
            {uploading ? <Loader2 className="h-6 w-6 animate-spin" /> : <Plus className="h-7 w-7 transition-transform duration-200 group-hover:rotate-90" />}
          </button>
        )}
      </motion.div>

      {items.length === 0 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          className="glass rounded-2xl p-10 text-center text-sm text-text-muted">
          Todavía no hay nada aquí. Agrega la primera cosa que te recuerda a ella.
        </motion.div>
      )}

      <div className="columns-2 gap-5 sm:columns-3">
        {items.map((item, i) => (
          <motion.div key={item.id}
            initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }} transition={{ delay: (i % 6) * 0.06, duration: 0.5 }}
            className="group relative mb-5 break-inside-avoid cursor-pointer"
            onClick={() => setSeleccionada(item.id === seleccionada ? null : item.id)}>
            <div className="overflow-hidden rounded-2xl">
              <img src={thumbnailUrl(item.foto_url, 500)} alt="" loading="lazy" decoding="async" onError={fallbackAOriginal(item.foto_url)}
                className="w-full object-cover transition-transform duration-500 group-hover:scale-105" />
            </div>
            {item.texto && (
              <motion.div
                initial={false}
                animate={{ opacity: seleccionada === item.id ? 1 : 0, y: seleccionada === item.id ? 0 : 8 }}
                className="absolute inset-x-0 bottom-0 rounded-b-2xl bg-gradient-to-t from-black/80 via-black/50 to-transparent px-4 pb-4 pt-10 pointer-events-none">
                <p className="text-sm text-white/90">{item.texto}</p>
              </motion.div>
            )}
            {puedeEditar && (
              <button onClick={e => { e.stopPropagation(); handleDelete(item.id); }}
                className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-black/70 text-white opacity-0 backdrop-blur transition-opacity group-hover:opacity-100 hover:bg-red">
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            )}
          </motion.div>
        ))}
      </div>

      {/* Modal agregar */}
      <AnimatePresence>
        {modal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4" onClick={() => setModal(false)}>
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
              onClick={e => e.stopPropagation()}
              className="glass w-full max-w-md space-y-4 rounded-2xl p-6">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-medium">Agregar recuerdo</h3>
                <button onClick={() => setModal(false)} className="text-text-muted hover:text-white"><X className="h-5 w-5" /></button>
              </div>
              <div>
                <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={e => handleFile(e.target.files?.[0] ?? null)} />
                {preview ? (
                  <div className="relative">
                    <img src={preview} alt="preview" className="h-40 w-full rounded-xl object-cover" />
                    <button onClick={() => { handleFile(null); if (inputRef.current) inputRef.current.value = ''; }}
                      className="absolute right-2 top-2 rounded-full bg-black/70 p-1 text-white hover:bg-red"><X className="h-4 w-4" /></button>
                  </div>
                ) : (
                  <button onClick={() => inputRef.current?.click()}
                    className="w-full rounded-xl border border-dashed border-border py-10 text-sm text-text-muted hover:border-red/40 hover:text-white transition-colors">
                    Seleccionar imagen *
                  </button>
                )}
              </div>
              <textarea value={texto} onChange={e => setTexto(e.target.value)}
                placeholder="¿Por qué te recuerda a ella? (opcional)" rows={3}
                className="w-full rounded-xl border border-border bg-panel/70 px-4 py-3 text-sm text-white placeholder:text-text-muted focus:border-red/60 focus:outline-none resize-none" />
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
