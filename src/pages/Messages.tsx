import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, X, Send } from 'lucide-react';
import toast from 'react-hot-toast';
import { SectionTitle } from '../components/ui/GlassCard';
import { useSupabaseTable } from '../hooks/useSupabaseTable';
import { useComentariosMensaje } from '../hooks/useComentariosMensaje';
import { useTypingIndicator } from '../hooks/useTypingIndicator';
import { useAuth } from '../context/AuthContext';
import { isSupabaseConfigured } from '../lib/supabase';
import { mensajesDemo } from '../data/demoData';
import type { Mensaje } from '../types';

function RespuestasCarta({ mensajeId }: { mensajeId: string }) {
  const { nombre } = useAuth();
  const { comentarios, add } = useComentariosMensaje(mensajeId);
  const { escribiendo, notificarEscribiendo } = useTypingIndicator(`mensaje:${mensajeId}`);
  const [texto, setTexto] = useState('');
  const [enviando, setEnviando] = useState(false);

  if (!isSupabaseConfigured) return null;

  const handleEnviar = async () => {
    if (!texto.trim()) return;
    setEnviando(true);
    const ok = await add(nombre || 'Anónimo', texto.trim());
    if (ok) setTexto('');
    else toast.error('No se pudo enviar');
    setEnviando(false);
  };

  return (
    <div className="mt-6 border-t border-border pt-5">
      <p className="mb-3 text-xs font-semibold uppercase tracking-[0.15em] text-text-muted/60">Respuestas</p>

      {comentarios.length > 0 && (
        <div className="mb-3 max-h-44 space-y-2.5 overflow-y-auto pr-1">
          {comentarios.map((c) => (
            <div key={c.id} className="rounded-xl bg-white/[0.04] px-3.5 py-2.5">
              <p className="text-sm text-white/90">{c.texto}</p>
              <p className="mt-1 text-[10px] text-text-muted">— {c.autor}</p>
            </div>
          ))}
        </div>
      )}

      {escribiendo.length > 0 && (
        <p className="mb-2 text-xs italic text-text-muted">
          {escribiendo.join(', ')} {escribiendo.length === 1 ? 'está' : 'están'} escribiendo...
        </p>
      )}
      <div className="flex items-end gap-2">
        <textarea
          value={texto}
          onChange={(e) => { setTexto(e.target.value); notificarEscribiendo(); }}
          placeholder="Escribe una respuesta..."
          rows={2}
          className="w-full resize-none rounded-xl border border-border bg-panel/70 px-3.5 py-2.5 text-sm text-white placeholder:text-text-muted focus:border-red/60 focus:outline-none"
        />
        <button onClick={handleEnviar} disabled={enviando || !texto.trim()}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-red-bright to-red-dark text-white transition-transform hover:scale-105 disabled:opacity-50 disabled:hover:scale-100">
          <Send className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

export function Messages() {
  const { data: mensajes } = useSupabaseTable<Mensaje>('mensajes', mensajesDemo, {
    orderBy: 'fecha',
    ascending: false,
  });
  const [abierto, setAbierto] = useState<Mensaje | null>(null);

  return (
    <div>
      <SectionTitle
        eyebrow="Correspondencia"
        title="Mensajes"
        subtitle="Cada sobre guarda algo que quise decirte."
      />

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {mensajes.map((m, i) => (
          <motion.button
            key={m.id}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.06, duration: 0.4 }}
            onClick={() => setAbierto(m)}
            className="glass glass-hover group flex flex-col items-center gap-3 rounded-2xl p-8 text-center"
          >
            <div className="relative flex h-14 w-14 items-center justify-center rounded-xl bg-red/15 transition-transform group-hover:-translate-y-1">
              <Mail className="h-6 w-6 text-red-bright" />
              {!m.leido && (
                <span className="absolute -right-1 -top-1 h-3 w-3 rounded-full bg-red-bright ring-2 ring-bg" />
              )}
            </div>
            <p className="font-display text-base font-medium">Mensaje {m.numero}</p>
            <p className="text-xs text-text-muted">{m.fecha}</p>
          </motion.button>
        ))}
      </div>

      <AnimatePresence>
        {abierto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
            onClick={() => setAbierto(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.85, rotateX: -12 }}
              animate={{ opacity: 1, scale: 1, rotateX: 0 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="glass relative w-full max-w-lg overflow-y-auto rounded-2xl p-8 sm:p-10"
              style={{ background: 'linear-gradient(180deg, #151515, #0f0f0f)', maxHeight: '90vh' }}
            >
              <button
                onClick={() => setAbierto(null)}
                className="absolute right-4 top-4 rounded-lg p-1.5 text-text-muted hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
              <p className="mb-1 text-xs font-semibold uppercase tracking-[0.2em] text-red-bright">
                Mensaje {abierto.numero} · {abierto.fecha}
              </p>
              <h3 className="font-display text-2xl font-semibold">{abierto.titulo}</h3>
              <p className="mt-5 whitespace-pre-line font-display text-[15px] leading-relaxed text-text-muted">
                {abierto.contenido}
              </p>
              <RespuestasCarta mensajeId={abierto.id} />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
