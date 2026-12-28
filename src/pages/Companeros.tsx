import { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, Loader2, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { SectionTitle } from '../components/ui/GlassCard';
import { useCompaneros } from '../hooks/useCompaneros';
import { useAuth } from '../context/AuthContext';
import { useConfirm } from '../components/ui/ConfirmProvider';
import { thumbnailUrl, fallbackAOriginal } from '../lib/image';

const PAW_SVG = (
  <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5">
    <ellipse cx="7" cy="10" rx="2.2" ry="2.8" />
    <ellipse cx="17" cy="10" rx="2.2" ry="2.8" />
    <ellipse cx="4" cy="5.5" rx="1.7" ry="2.2" />
    <ellipse cx="10" cy="4" rx="1.7" ry="2.2" />
    <ellipse cx="14" cy="4" rx="1.7" ry="2.2" />
    <ellipse cx="20" cy="5.5" rx="1.7" ry="2.2" />
    <path d="M12 17c-3 0-5.5-2-6-4.5-.3-1.2.5-2.5 1.8-2.5h8.4c1.3 0 2.1 1.3 1.8 2.5-.5 2.5-3 4.5-6 4.5z" />
  </svg>
);

export function Companeros() {
  const { companeros, apiAvailable, uploading, add, remove } = useCompaneros();
  const { puedeEditar } = useAuth();
  const confirm = useConfirm();
  const [modal, setModal] = useState(false);
  const [nombre, setNombre] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = (f: File | null) => {
    setFile(f);
    if (f) { const r = new FileReader(); r.onload = () => setPreview(r.result as string); r.readAsDataURL(f); }
    else setPreview(null);
  };

  const handleSubmit = async () => {
    if (!file) { toast.error('Selecciona una foto'); return; }
    if (!nombre.trim()) { toast.error('Ponle un nombre'); return; }
    try {
      await add(file, nombre.trim());
      toast.success('Compañero agregado');
      setModal(false); setNombre(''); setFile(null); setPreview(null);
    } catch (err) { toast.error(err instanceof Error ? err.message : 'Error al agregar'); }
  };

  const handleDelete = async (id: string, nombreComp: string) => {
    const ok = await confirm({ message: `¿Eliminar a "${nombreComp}"? No se puede deshacer.` });
    if (!ok) return;
    remove(id).then((eliminado) => eliminado ? toast.success('Eliminado') : toast.error('Error'));
  };

  return (
    <div>
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
        className="mb-10 flex flex-wrap items-start justify-between gap-4">
        <SectionTitle eyebrow="Familia peluda" title="Compañeros" subtitle="Los que nos acompañan con patitas y amor." />
        {apiAvailable && puedeEditar && (
          <button onClick={() => setModal(true)} disabled={uploading}
            className="group relative flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-red-bright to-red-dark text-white shadow-lg shadow-red/30 transition-transform duration-200 hover:scale-110 active:scale-95 disabled:opacity-60">
            {uploading ? <Loader2 className="h-6 w-6 animate-spin" /> : <Plus className="h-7 w-7 transition-transform duration-200 group-hover:rotate-90" />}
          </button>
        )}
      </motion.div>

      {companeros.length === 0 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          className="glass rounded-2xl p-10 text-center text-sm text-text-muted">
          Todavía no hay compañeros. Agrega la primera mascota.
        </motion.div>
      )}

      {/* Caminito de huellas */}
      <div className="relative mx-auto max-w-2xl">
        {/* Línea punteada vertical de fondo */}
        {companeros.length > 1 && (
          <div className="absolute left-1/2 top-0 bottom-0 w-px -translate-x-1/2 border-l-2 border-dashed border-red/20" />
        )}

        {companeros.map((comp, i) => {
          const isLeft = i % 2 === 0;
          return (
            <div key={comp.id}>
              {/* Huellita entre mascotas */}
              {i > 0 && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.5 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4 }}
                  className="relative z-10 mx-auto flex h-12 w-12 items-center justify-center text-red/40"
                  style={{ transform: `rotate(${isLeft ? -15 : 15}deg)` }}
                >
                  {PAW_SVG}
                </motion.div>
              )}

              <motion.div
                initial={{ opacity: 0, x: isLeft ? -30 : 30, y: 10 }}
                whileInView={{ opacity: 1, x: 0, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.1, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                className={`relative z-10 mb-4 flex ${isLeft ? 'justify-start' : 'justify-end'}`}
              >
                <div className="group relative w-64 sm:w-72">
                  {/* Foto circular */}
                  <div className="mx-auto h-52 w-52 overflow-hidden rounded-full border-4 border-red/20 shadow-[0_0_30px_-8px_rgba(200,10,25,0.4)] transition-shadow duration-500 group-hover:shadow-[0_0_40px_-4px_rgba(255,20,35,0.5)] sm:h-60 sm:w-60">
                    <img src={thumbnailUrl(comp.foto_url, 300)} alt={comp.nombre} loading="lazy" decoding="async" onError={fallbackAOriginal(comp.foto_url)}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" />
                  </div>
                  {/* Nombre */}
                  <p className="mt-4 text-center font-display text-xl font-semibold">{comp.nombre}</p>
                  {/* Huellita decorativa debajo del nombre */}
                  <div className="mx-auto mt-1 flex justify-center text-red/30">{PAW_SVG}</div>
                  {/* Eliminar */}
                  {puedeEditar && (
                    <button onClick={() => handleDelete(comp.id, comp.nombre)}
                      className="absolute right-0 top-0 flex h-8 w-8 items-center justify-center rounded-full bg-black/70 text-white opacity-0 backdrop-blur transition-opacity group-hover:opacity-100 hover:bg-red">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </motion.div>
            </div>
          );
        })}

        {/* Huellita final */}
        {companeros.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="relative z-10 mx-auto flex h-12 w-12 items-center justify-center text-red/25"
          >
            {PAW_SVG}
          </motion.div>
        )}
      </div>

      {/* Modal agregar */}
      <AnimatePresence>
        {modal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4" onClick={() => setModal(false)}>
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
              onClick={e => e.stopPropagation()}
              className="glass w-full max-w-sm space-y-4 rounded-2xl p-6">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-medium">Nuevo compañero</h3>
                <button onClick={() => setModal(false)} className="text-text-muted hover:text-white"><X className="h-5 w-5" /></button>
              </div>
              <div>
                <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={e => handleFile(e.target.files?.[0] ?? null)} />
                {preview ? (
                  <div className="relative mx-auto h-40 w-40">
                    <img src={preview} alt="preview" className="h-full w-full rounded-full object-cover border-2 border-red/30" />
                    <button onClick={() => { handleFile(null); if (inputRef.current) inputRef.current.value = ''; }}
                      className="absolute right-0 top-0 rounded-full bg-black/70 p-1 text-white hover:bg-red"><X className="h-4 w-4" /></button>
                  </div>
                ) : (
                  <button onClick={() => inputRef.current?.click()}
                    className="mx-auto flex h-40 w-40 items-center justify-center rounded-full border-2 border-dashed border-border text-sm text-text-muted hover:border-red/40 hover:text-white transition-colors">
                    Foto *
                  </button>
                )}
              </div>
              <input type="text" value={nombre} onChange={e => setNombre(e.target.value)} placeholder="Nombre de la mascota *"
                className="w-full rounded-xl border border-border bg-panel/70 px-4 py-3 text-center text-sm text-white placeholder:text-text-muted focus:border-red/60 focus:outline-none" />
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
