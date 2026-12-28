import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle } from 'lucide-react';

interface ConfirmOptions {
  title?: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
}

type ConfirmFn = (options: ConfirmOptions | string) => Promise<boolean>;

const ConfirmContext = createContext<ConfirmFn | null>(null);

export function useConfirm(): ConfirmFn {
  const ctx = useContext(ConfirmContext);
  if (!ctx) throw new Error('useConfirm debe usarse dentro de ConfirmProvider');
  return ctx;
}

interface ConfirmState extends ConfirmOptions {
  open: boolean;
}

export function ConfirmProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ConfirmState | null>(null);
  const resolveRef = useRef<((value: boolean) => void) | null>(null);

  const confirm = useCallback<ConfirmFn>((options) => {
    const opts = typeof options === 'string' ? { message: options } : options;
    setState({
      open: true,
      danger: true,
      confirmLabel: 'Eliminar',
      cancelLabel: 'Cancelar',
      ...opts,
    });
    return new Promise<boolean>((resolve) => {
      resolveRef.current = resolve;
    });
  }, []);

  const handle = useCallback((value: boolean) => {
    setState((prev) => (prev ? { ...prev, open: false } : prev));
    resolveRef.current?.(value);
    resolveRef.current = null;
  }, []);

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      <AnimatePresence>
        {state?.open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
            onClick={() => handle(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
              className="glass relative w-full max-w-sm rounded-2xl p-6"
            >
              <div className="mb-4 flex items-center gap-3">
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                    state.danger ? 'bg-red/15 text-red-bright' : 'bg-white/10 text-text-muted'
                  }`}
                >
                  <AlertTriangle className="h-5 w-5" />
                </div>
                <h3 className="font-display text-lg font-medium">{state.title ?? '¿Estás seguro?'}</h3>
              </div>
              <p className="mb-6 text-sm text-text-muted">{state.message}</p>
              <div className="flex justify-end gap-2">
                <button
                  onClick={() => handle(false)}
                  className="rounded-xl border border-border px-4 py-2 text-sm text-text-muted transition-colors hover:border-white/30 hover:text-white"
                >
                  {state.cancelLabel}
                </button>
                <button
                  onClick={() => handle(true)}
                  className="rounded-xl bg-gradient-to-r from-red-dark to-red px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-red/20 transition-transform hover:-translate-y-0.5"
                >
                  {state.confirmLabel}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </ConfirmContext.Provider>
  );
}
