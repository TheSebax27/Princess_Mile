import { Menu } from 'lucide-react';
import { useMemo } from 'react';
import { configDemo } from '../../data/demoData';
import { usePresence } from '../../hooks/usePresence';
import { useAuth } from '../../context/AuthContext';

const dias = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const meses = [
  'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
  'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre',
];

function PresenceBadge() {
  const { authId } = useAuth();
  const activos = usePresence();
  const otros = activos.filter((u) => u.auth_id !== authId);

  if (otros.length === 0) return null;

  const texto = otros.length === 1
    ? `${otros[0].nombre} está conectada`
    : `${otros.length} personas conectadas`;

  return (
    <div className="hidden items-center gap-2 rounded-full border border-green-500/20 bg-green-500/10 px-3 py-1.5 sm:flex">
      <span className="relative flex h-2 w-2">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-75" />
        <span className="relative inline-flex h-2 w-2 rounded-full bg-green-400" />
      </span>
      <span className="text-xs font-medium text-green-400">{texto}</span>
    </div>
  );
}

export function Header({ onMenuClick }: { onMenuClick?: () => void }) {
  const fecha = useMemo(() => {
    const now = new Date();
    return `${dias[now.getDay()]}, ${now.getDate()} de ${meses[now.getMonth()]}`;
  }, []);

  return (
    <header className="sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-border bg-bg/70 px-5 py-4 backdrop-blur-xl sm:px-8">
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="rounded-lg p-2 text-text-muted hover:bg-white/5 hover:text-white lg:hidden"
          aria-label="Abrir menú"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div>
          <h1 className="font-display text-xl font-medium sm:text-2xl">
            Hola, {configDemo.nombre_visitante}
          </h1>
          <p className="text-xs capitalize text-text-muted sm:text-sm">{fecha}</p>
        </div>
      </div>
      <PresenceBadge />
    </header>
  );
}
