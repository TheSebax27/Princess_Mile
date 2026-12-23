import { Component, type ErrorInfo, type ReactNode } from 'react';
import { RefreshCw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  error: Error | null;
}

/**
 * Red de seguridad: sin esto, cualquier error al renderizar deja la pantalla
 * completamente negra (React desmonta todo el árbol y no hay nada que lo
 * contenga). Acá se muestra un mensaje con botón de recargar en vez de eso,
 * y se loguea el error en consola para poder diagnosticarlo.
 */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[ErrorBoundary]', error, info.componentStack);
  }

  render() {
    if (this.state.error) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center gap-5 bg-bg px-6 text-center">
          <p className="font-display text-xl font-medium text-white">Algo se rompió</p>
          <p className="max-w-sm text-sm text-text-muted">
            Hubo un error inesperado en esta sección. Intentá recargar la página.
          </p>
          <button
            onClick={() => window.location.reload()}
            className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-red-dark to-red px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-red/20 transition-transform hover:-translate-y-0.5"
          >
            <RefreshCw className="h-4 w-4" /> Recargar
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
