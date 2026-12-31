import { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Home,
  Mail,
  Image,
  Music,
  Headphones,
  Flower2,
  CalendarHeart,
  MapPin,
  Lock,
  Globe,
  BookHeart,
  Sparkles,
  PawPrint,
  Settings,
  Heart,
  Swords,
  Mic,
  Film,
  StickyNote,
  Users,
  Trophy,
  HeartHandshake,
  ChevronDown,
  Ticket,
} from 'lucide-react';
import clsx from 'clsx';
import type { LucideIcon } from 'lucide-react';

interface NavItem { to: string; label: string; icon: LucideIcon }
interface NavGroup { label: string; items: NavItem[] }

const sections: (NavItem | NavGroup)[] = [
  { to: '/', label: 'Inicio', icon: Home },
  {
    label: 'Nosotros',
    items: [
      { to: '/nuestro-mundo', label: 'Nuestro Mundo', icon: Globe },
      { to: '/deseos', label: 'Libro de Deseos', icon: BookHeart },
      { to: '/fechas', label: 'Fechas', icon: CalendarHeart },
      { to: '/planes', label: 'Planes', icon: MapPin },
      { to: '/companeros', label: 'Compañeros', icon: PawPrint },
      { to: '/retos', label: 'Retos de Pareja', icon: Swords },
      { to: '/comparador', label: 'Él vs Ella', icon: Users },
      { to: '/logros', label: 'Logros', icon: Trophy },
      { to: '/citas', label: '100 Citas', icon: HeartHandshake },
    ],
  },
  {
    label: 'Para Ella',
    items: [
      { to: '/mensajes', label: 'Mensajes', icon: Mail },
      { to: '/cupones', label: 'Cupones', icon: Ticket },
      { to: '/galeria', label: 'Galería', icon: Image },
      { to: '/recuerda', label: 'Me Recuerda a Ella', icon: Sparkles },
      { to: '/quien-es', label: 'Quién es', icon: Flower2 },
    ],
  },
  {
    label: 'Música y Voces',
    items: [
      { to: '/playlist', label: 'Playlist', icon: Music },
      { to: '/audios', label: 'Audios', icon: Headphones },
      { to: '/voces', label: 'Álbum de Voces', icon: Mic },
    ],
  },
  {
    label: 'Diversión',
    items: [
      { to: '/pelis', label: 'Pelis y Series', icon: Film },
      { to: '/muro', label: 'Muro de Post-its', icon: StickyNote },
    ],
  },
  { to: '/secreto', label: 'Secreto', icon: Lock },
];

function isGroup(entry: NavItem | NavGroup): entry is NavGroup {
  return 'items' in entry;
}

const KEY_GRUPOS_COLAPSADOS = 'princesa-mile:sidebar-colapsados';

function leerColapsados(): Set<string> {
  try {
    const guardado = localStorage.getItem(KEY_GRUPOS_COLAPSADOS);
    return guardado ? new Set(JSON.parse(guardado)) : new Set();
  } catch {
    return new Set();
  }
}

function SidebarLink({ to, label, icon: Icon, onClick }: NavItem & { onClick?: () => void }) {
  return (
    <NavLink
      to={to}
      end={to === '/'}
      onClick={onClick}
      className={({ isActive }) =>
        clsx(
          'group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-all duration-300',
          isActive
            ? 'bg-red/15 text-white shadow-[inset_0_0_0_1px_rgba(193,18,31,0.35)]'
            : 'text-text-muted hover:bg-white/[0.04] hover:text-white',
        )
      }
    >
      <Icon className="h-4 w-4 shrink-0 transition-colors group-hover:text-red-bright" />
      <span>{label}</span>
    </NavLink>
  );
}

export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const location = useLocation();
  const [colapsados, setColapsados] = useState<Set<string>>(leerColapsados);

  const toggleGrupo = (label: string) => {
    setColapsados((prev) => {
      const next = new Set(prev);
      if (next.has(label)) next.delete(label);
      else next.add(label);
      localStorage.setItem(KEY_GRUPOS_COLAPSADOS, JSON.stringify([...next]));
      return next;
    });
  };

  return (
    <aside className="flex h-full w-64 shrink-0 flex-col border-r border-border bg-panel/60 backdrop-blur-xl">
      <div className="flex items-center gap-2 px-6 py-6">
        <Heart className="h-5 w-5 text-red-bright" fill="currentColor" />
        <span className="font-display text-lg font-semibold tracking-wide">
          princesa-Mile
        </span>
      </div>

      <div className="mx-5 h-px bg-border" />

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {sections.map((entry, i) => {
          if (!isGroup(entry)) {
            return <SidebarLink key={entry.to} {...entry} onClick={onNavigate} />;
          }
          const tieneActiva = entry.items.some((item) => location.pathname === item.to);
          const abierto = tieneActiva || !colapsados.has(entry.label);
          return (
            <div key={entry.label} className={clsx(i > 0 && 'mt-4')}>
              <button
                type="button"
                onClick={() => toggleGrupo(entry.label)}
                className="mb-1 flex w-full items-center justify-between rounded-lg px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.15em] text-text-muted/60 transition-colors hover:text-text-muted"
              >
                {entry.label}
                <ChevronDown className={clsx('h-3 w-3 transition-transform duration-300', !abierto && '-rotate-90')} />
              </button>
              <AnimatePresence initial={false}>
                {abierto && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.25 }}
                    className="overflow-hidden"
                  >
                    {entry.items.map((item) => (
                      <SidebarLink key={item.to} {...item} onClick={onNavigate} />
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </nav>

      <div className="mx-5 h-px bg-border" />

      <div className="px-3 py-4">
        <NavLink
          to="/configuracion"
          onClick={onNavigate}
          className={({ isActive }) =>
            clsx(
              'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors',
              isActive ? 'text-white' : 'text-text-muted hover:text-white',
            )
          }
        >
          <Settings className="h-4 w-4" />
          Configuración
        </NavLink>
      </div>
    </aside>
  );
}
