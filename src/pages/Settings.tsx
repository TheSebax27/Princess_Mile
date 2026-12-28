import { useState, type FormEvent } from 'react';
import { LogOut, Database, Info, ShieldCheck, Clock, Users, UserPlus, Loader2, Trash2, Eye, EyeOff } from 'lucide-react';
import toast from 'react-hot-toast';
import { SectionTitle, GlassCard } from '../components/ui/GlassCard';
import { useAuth } from '../context/AuthContext';
import { useConfirm } from '../components/ui/ConfirmProvider';
import { useUsuarios } from '../hooks/useUsuarios';
import { usePresence } from '../hooks/usePresence';
import { isSupabaseConfigured } from '../lib/supabase';
import { traducirErrorAuth } from '../lib/authErrors';
import type { Rol } from '../types';

const ROL_LABEL: Record<string, string> = {
  admin: 'Administrador',
  editor: 'Editor',
  visualizador: 'Visualizador',
};

const ROLES: Rol[] = ['visualizador', 'editor', 'admin'];

function GestionUsuarios() {
  const { usuarios, loading, cambiarRol, crearUsuario, eliminarUsuario } = useUsuarios(true);
  const confirm = useConfirm();
  const activos = usePresence();
  const idsActivos = new Set(activos.map((a) => a.auth_id));
  const [mostrarForm, setMostrarForm] = useState(false);
  const [nuevoNombre, setNuevoNombre] = useState('');
  const [nuevoEmail, setNuevoEmail] = useState('');
  const [nuevoPassword, setNuevoPassword] = useState('');
  const [nuevoRol, setNuevoRol] = useState<Rol>('visualizador');
  const [creando, setCreando] = useState(false);
  const [mostrarPassword, setMostrarPassword] = useState(false);

  const handleChange = async (id: string, rol: Rol) => {
    const ok = await cambiarRol(id, rol);
    if (ok) toast.success('Rol actualizado');
    else toast.error('No se pudo actualizar el rol');
  };

  const resetForm = () => {
    setNuevoNombre(''); setNuevoEmail(''); setNuevoPassword(''); setNuevoRol('visualizador');
    setMostrarPassword(false);
  };

  const handleCrear = async (e: FormEvent) => {
    e.preventDefault();
    if (!nuevoNombre.trim() || !nuevoEmail.trim() || !nuevoPassword.trim()) {
      toast.error('Completa todos los campos');
      return;
    }
    if (nuevoPassword.length < 6) {
      toast.error('La contraseña debe tener al menos 6 caracteres');
      return;
    }
    setCreando(true);
    const result = await crearUsuario(nuevoEmail.trim(), nuevoPassword, nuevoNombre.trim(), nuevoRol);
    if (result.ok) {
      toast.success('Usuario creado');
      resetForm();
      setMostrarForm(false);
    } else {
      const msg = typeof result.error === 'string' && result.error ? result.error : 'No se pudo crear el usuario';
      toast.error(traducirErrorAuth(msg));
    }
    setCreando(false);
  };

  const handleEliminar = async (id: string, authId: string, nombre: string) => {
    const confirmado = await confirm({ message: `¿Eliminar a ${nombre}? Esta acción no se puede deshacer.` });
    if (!confirmado) return;
    const ok = await eliminarUsuario(id, authId);
    if (ok) toast.success('Usuario eliminado');
    else toast.error('No se pudo eliminar');
  };

  return (
    <GlassCard className="p-5" hover={false}>
      <div className="mb-3 flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red/15">
            <Users className="h-4 w-4 text-red-bright" />
          </div>
          <div>
            <p className="text-sm font-medium">Usuarios y roles</p>
            <p className="text-xs text-text-muted">
              Administra las cuentas y sus permisos.
              {activos.length > 0 && (
                <span className="ml-1.5 text-green-400">· {activos.length} en línea ahora</span>
              )}
            </p>
          </div>
        </div>
        <button onClick={() => setMostrarForm(!mostrarForm)}
          className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-red-bright to-red-dark text-white shadow-lg shadow-red/30 transition-transform hover:scale-110 active:scale-95">
          <UserPlus className="h-4 w-4" />
        </button>
      </div>

      {/* Formulario crear usuario */}
      {mostrarForm && (
        <form onSubmit={handleCrear} className="mb-4 space-y-2.5 rounded-xl border border-red/20 bg-panel/50 p-4">
          <p className="text-xs font-medium text-red-bright">Nuevo usuario</p>
          <input type="text" value={nuevoNombre} onChange={e => setNuevoNombre(e.target.value)}
            placeholder="Nombre" autoComplete="name" disabled={creando}
            className="w-full rounded-lg border border-border bg-panel-2 px-3 py-2 text-sm text-white placeholder:text-text-muted focus:border-red/60 focus:outline-none disabled:opacity-60" />
          <input type="email" value={nuevoEmail} onChange={e => setNuevoEmail(e.target.value)}
            placeholder="Correo electrónico" autoComplete="email" disabled={creando}
            className="w-full rounded-lg border border-border bg-panel-2 px-3 py-2 text-sm text-white placeholder:text-text-muted focus:border-red/60 focus:outline-none disabled:opacity-60" />
          <div className="relative">
            <input type={mostrarPassword ? 'text' : 'password'} value={nuevoPassword}
              onChange={e => setNuevoPassword(e.target.value)}
              placeholder="Contraseña (mín. 6 caracteres)" autoComplete="new-password" disabled={creando}
              className="w-full rounded-lg border border-border bg-panel-2 px-3 py-2 pr-9 text-sm text-white placeholder:text-text-muted focus:border-red/60 focus:outline-none disabled:opacity-60" />
            <button type="button" onClick={() => setMostrarPassword(!mostrarPassword)} tabIndex={-1}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-text-muted hover:text-white">
              {mostrarPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          <select value={nuevoRol} onChange={e => setNuevoRol(e.target.value as Rol)} disabled={creando}
            className="w-full rounded-lg border border-border bg-panel-2 px-3 py-2 text-sm text-white focus:border-red/60 focus:outline-none disabled:opacity-60">
            {ROLES.map(r => <option key={r} value={r}>{ROL_LABEL[r]}</option>)}
          </select>
          <div className="flex gap-2 pt-1">
            <button type="submit" disabled={creando}
              className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-red-dark to-red px-3 py-2 text-sm font-medium text-white shadow-lg shadow-red/20 transition-transform hover:-translate-y-0.5 disabled:opacity-60">
              {creando && <Loader2 className="h-3.5 w-3.5 animate-spin" />} Crear
            </button>
            <button type="button" onClick={() => { setMostrarForm(false); resetForm(); }} disabled={creando}
              className="rounded-lg border border-border px-3 py-2 text-sm text-text-muted hover:text-white transition-colors disabled:opacity-60">
              Cancelar
            </button>
          </div>
        </form>
      )}

      {loading && <p className="text-xs text-text-muted">Cargando...</p>}
      {!loading && usuarios.length === 0 && <p className="text-xs text-text-muted">Todavía no se registró nadie.</p>}

      <div className="space-y-2">
        {usuarios.map((u) => (
          <div key={u.id} className="group flex items-center justify-between gap-3 rounded-xl border border-border bg-panel/70 px-3.5 py-2.5">
            <span className="flex items-center gap-2 truncate text-sm">
              <span
                className={`h-2 w-2 shrink-0 rounded-full ${idsActivos.has(u.auth_id) ? 'bg-green-400' : 'bg-white/15'}`}
                title={idsActivos.has(u.auth_id) ? 'En línea' : 'Desconectado'}
              />
              {u.nombre}
            </span>
            <div className="flex items-center gap-2">
              <select
                value={u.rol}
                onChange={(e) => handleChange(u.id, e.target.value as Rol)}
                className="rounded-lg border border-border bg-panel-2 px-2 py-1.5 text-xs text-white focus:border-red/60 focus:outline-none"
              >
                {ROLES.map((r) => (
                  <option key={r} value={r}>{ROL_LABEL[r]}</option>
                ))}
              </select>
              <button onClick={() => handleEliminar(u.id, u.auth_id, u.nombre)}
                className="text-text-muted opacity-0 transition-opacity group-hover:opacity-100 hover:text-red-bright">
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </GlassCard>
  );
}

export function Settings() {
  const { logout, nombre, rol, esAdmin, duracionSesion, setDuracionSesion } = useAuth();

  return (
    <div>
      <SectionTitle eyebrow="Ajustes" title="Configuración" />

      <div className="space-y-4">
        {rol && (
          <GlassCard className="flex items-center gap-4 p-5" hover={false}>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red/15">
              <ShieldCheck className="h-4 w-4 text-red-bright" />
            </div>
            <div>
              <p className="text-sm font-medium">{nombre ?? 'Tu cuenta'}</p>
              <p className="text-xs text-text-muted">Rol: {ROL_LABEL[rol] ?? rol}</p>
            </div>
          </GlassCard>
        )}

        <GlassCard className="p-5" hover={false}>
          <div className="mb-3 flex items-center gap-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red/15">
              <Clock className="h-4 w-4 text-red-bright" />
            </div>
            <div>
              <p className="text-sm font-medium">Mantener sesión iniciada</p>
              <p className="text-xs text-text-muted">Elegí cuánto tiempo querés seguir conectada.</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => setDuracionSesion('siempre')}
              className={`rounded-xl border px-3 py-2 text-sm font-medium transition-colors ${
                duracionSesion === 'siempre'
                  ? 'border-red/60 bg-red/15 text-white'
                  : 'border-border bg-panel/70 text-text-muted hover:border-red/30'
              }`}
            >
              Siempre
            </button>
            <button
              onClick={() => setDuracionSesion('1h')}
              className={`rounded-xl border px-3 py-2 text-sm font-medium transition-colors ${
                duracionSesion === '1h'
                  ? 'border-red/60 bg-red/15 text-white'
                  : 'border-border bg-panel/70 text-text-muted hover:border-red/30'
              }`}
            >
              1 hora
            </button>
          </div>
        </GlassCard>

        {esAdmin && <GestionUsuarios />}

        <GlassCard className="flex items-center gap-4 p-5" hover={false}>
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red/15">
            <Database className="h-4 w-4 text-red-bright" />
          </div>
          <div>
            <p className="text-sm font-medium">Conexión a Supabase</p>
            <p className="text-xs text-text-muted">
              {isSupabaseConfigured
                ? 'Conectado. Los datos se están leyendo desde tu base de datos.'
                : 'Modo demo: configura VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY en tu .env para usar datos reales.'}
            </p>
          </div>
        </GlassCard>

        <GlassCard className="flex items-center gap-4 p-5" hover={false}>
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red/15">
            <Info className="h-4 w-4 text-red-bright" />
          </div>
          <div>
            <p className="text-sm font-medium">princesa-Mile</p>
            <p className="text-xs text-text-muted">Versión 1.0.0</p>
          </div>
        </GlassCard>

        <button
          onClick={logout}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-border px-5 py-3 text-sm text-text-muted transition-colors hover:border-red/40 hover:text-red-bright"
        >
          <LogOut className="h-4 w-4" />
          Cerrar sesión
        </button>
      </div>
    </div>
  );
}
