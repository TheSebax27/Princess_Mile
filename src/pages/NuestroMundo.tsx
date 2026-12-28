import { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, Loader2, MapPin, Calendar, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { SectionTitle } from '../components/ui/GlassCard';
import { useNuestroMundo } from '../hooks/useNuestroMundo';
import { useAuth } from '../context/AuthContext';
import { useConfirm } from '../components/ui/ConfirmProvider';
import { thumbnailUrl, fallbackAOriginal } from '../lib/image';

export function NuestroMundo() {
  const { lugares, apiAvailable, uploading, add, remove } = useNuestroMundo();
  const { puedeEditar } = useAuth();
  const confirm = useConfirm();
  const [modal, setModal] = useState(false);
  const [titulo, setTitulo] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [fecha, setFecha] = useState('');
  const [ubicacion, setUbicacion] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = (f: File | null) => {
    setFile(f);
    if (f) { const r = new FileReader(); r.onload = () => setPreview(r.result as string); r.readAsDataURL(f); }
    else setPreview(null);
  };

  const handleSubmit = async () => {
    if (!titulo.trim()) { toast.error('Ponle un nombre al lugar'); return; }
    try {
      await add(file, titulo.trim(), descripcion.trim(), fecha, ubicacion.trim());
      toast.success('Lugar agregado');
      setModal(false); setTitulo(''); setDescripcion(''); setFecha(''); setUbicacion(''); setFile(null); setPreview(null);
    } catch (err) { toast.error(err instanceof Error ? err.message : 'Error al agregar'); }
  };

  const handleDelete = async (id: string, titulo: string) => {
    const ok = await confirm({ message: `¿Eliminar "${titulo}"? No se puede deshacer.` });
    if (!ok) return;
    remove(id).then((eliminado) => eliminado ? toast.success('Eliminado') : toast.error('Error'));
  };

  return (
    <div>
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
        className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <SectionTitle eyebrow="Aventuras" title="Nuestro Mundo" subtitle="Los lugares y momentos que hemos compartido juntos." />
        {apiAvailable && puedeEditar && (
          <button onClick={() => setModal(true)} disabled={uploading}
            className="group relative flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-red-bright to-red-dark text-white shadow-lg shadow-red/30 transition-transform duration-200 hover:scale-110 active:scale-95 disabled:opacity-60">
            {uploading ? <Loader2 className="h-6 w-6 animate-spin" /> : <Plus className="h-7 w-7 transition-transform duration-200 group-hover:rotate-90" />}
          </button>
        )}
      </motion.div>

      {lugares.length === 0 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          className="glass rounded-2xl p-10 text-center text-sm text-text-muted">
          Todavía no hay lugares. Agrega el primero con el botón de arriba.
        </motion.div>
      )}

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {lugares.map((lugar, i) => (
          <motion.div key={lugar.id}
            initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }} transition={{ delay: i * 0.06, duration: 0.5 }}
            className="glass group relative overflow-hidden rounded-2xl">
            {lugar.foto_url && (
              <div className="aspect-[16/10] w-full overflow-hidden">
                <img src={thumbnailUrl(lugar.foto_url, 500)} alt={lugar.titulo} loading="lazy" decoding="async" onError={fallbackAOriginal(lugar.foto_url)}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
              </div>
            )}
            <div className="p-5">
              <h3 className="font-display text-lg font-medium">{lugar.titulo}</h3>
              {lugar.descripcion && <p className="mt-1.5 text-sm text-text-muted">{lugar.descripcion}</p>}
              <div className="mt-3 flex flex-wrap gap-3 text-xs text-text-muted">
                {lugar.ubicacion && (
                  <span className="flex items-center gap-1"><MapPin className="h-3 w-3 text-red-bright" />{lugar.ubicacion}</span>
                )}
                {lugar.fecha && (
                  <span className="flex items-center gap-1"><Calendar className="h-3 w-3 text-red-bright" />{lugar.fecha}</span>
                )}
              </div>
            </div>
            {puedeEditar && (
              <button onClick={() => handleDelete(lugar.id, lugar.titulo)}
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
                <h3 className="font-display text-lg font-medium">Nuevo lugar</h3>
                <button onClick={() => setModal(false)} className="text-text-muted hover:text-white"><X className="h-5 w-5" /></button>
              </div>
              <input type="text" value={titulo} onChange={e => setTitulo(e.target.value)} placeholder="Nombre del lugar *"
                className="w-full rounded-xl border border-border bg-panel/70 px-4 py-3 text-sm text-white placeholder:text-text-muted focus:border-red/60 focus:outline-none" />
              <textarea value={descripcion} onChange={e => setDescripcion(e.target.value)} placeholder="Descripción o recuerdo (opcional)" rows={3}
                className="w-full rounded-xl border border-border bg-panel/70 px-4 py-3 text-sm text-white placeholder:text-text-muted focus:border-red/60 focus:outline-none resize-none" />
              <div className="grid grid-cols-2 gap-3">
                <input type="text" value={ubicacion} onChange={e => setUbicacion(e.target.value)} placeholder="Ubicación"
                  className="w-full rounded-xl border border-border bg-panel/70 px-4 py-3 text-sm text-white placeholder:text-text-muted focus:border-red/60 focus:outline-none" />
                <input type="date" value={fecha} onChange={e => setFecha(e.target.value)}
                  className="w-full rounded-xl border border-border bg-panel/70 px-4 py-3 text-sm text-white focus:border-red/60 focus:outline-none" />
              </div>
              <div>
                <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={e => handleFile(e.target.files?.[0] ?? null)} />
                {preview ? (
                  <div className="relative">
                    <img src={preview} alt="preview" className="h-32 w-full rounded-xl object-cover" />
                    <button onClick={() => { handleFile(null); if (inputRef.current) inputRef.current.value = ''; }}
                      className="absolute right-2 top-2 rounded-full bg-black/70 p-1 text-white hover:bg-red"><X className="h-4 w-4" /></button>
                  </div>
                ) : (
                  <button onClick={() => inputRef.current?.click()}
                    className="w-full rounded-xl border border-dashed border-border py-6 text-sm text-text-muted hover:border-red/40 hover:text-white transition-colors">
                    Agregar foto (opcional)
                  </button>
                )}
              </div>
              <button onClick={handleSubmit} disabled={uploading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-red-dark to-red px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-red/20 transition-transform hover:-translate-y-0.5 disabled:opacity-60">
                {uploading && <Loader2 className="h-4 w-4 animate-spin" />} Guardar lugar
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
