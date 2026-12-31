import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import type { Rol, Usuario } from '../types';

type DuracionSesion = 'siempre' | '1h';

interface AuthResult {
  ok: boolean;
  error?: string;
  requiereConfirmacion?: boolean;
}

interface AuthContextValue {
  isUnlocked: boolean;
  loading: boolean;
  authId: string | null;
  nombre: string | null;
  rol: Rol | null;
  puedeEditar: boolean;
  esAdmin: boolean;
  esEmisor: boolean;
  duracionSesion: DuracionSesion;
  setDuracionSesion: (d: DuracionSesion) => void;
  login: (email: string, password: string) => Promise<AuthResult>;
  signup: (email: string, password: string, nombre: string) => Promise<AuthResult>;
  logout: () => Promise<void>;
  pauseAuthListener: () => void;
  resumeAuthListener: () => void;
  recuperando: boolean;
  solicitarRecuperacion: (email: string) => Promise<AuthResult>;
  actualizarPassword: (password: string) => Promise<AuthResult>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const KEY_LOGIN_AT = 'princesa-mile:login-at';
const KEY_DURACION = 'princesa-mile:duracion-sesion';
const UNA_HORA_MS = 60 * 60 * 1000;

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [duracionSesion, setDuracionSesionState] = useState<DuracionSesion>(
    () => (localStorage.getItem(KEY_DURACION) as DuracionSesion) || 'siempre',
  );
  const [recuperando, setRecuperando] = useState(false);
  const authPausedRef = useRef(false);
  const pauseAuthListener = () => { authPausedRef.current = true; };
  const resumeAuthListener = () => { authPausedRef.current = false; };

  const creandoPerfilRef = useRef(false);

  const cargarUsuario = async (user: Session['user']) => {
    if (!supabase) return;
    const buscar = () => supabase!.from('usuarios').select('*').eq('auth_id', user.id).maybeSingle();
    let { data } = await buscar();

    // Cuenta recién registrada: el perfil se crea en la primera sesión, que puede
    // llegar después de confirmar el correo.
    if (!data && user.user_metadata?.registro_pendiente) {
      // Otra llamada ya lo está creando: que sea ella la que actualice el estado
      if (creandoPerfilRef.current) return;
      creandoPerfilRef.current = true;
      // Siempre "visualizador": nadie puede auto-asignarse admin/editor desde acá
      const { error } = await supabase
        .from('usuarios')
        .insert({ auth_id: user.id, nombre: user.user_metadata.nombre, rol: 'visualizador' });
      if (!error) await supabase.auth.updateUser({ data: { registro_pendiente: false } });
      ({ data } = await buscar());
      creandoPerfilRef.current = false;
    }

    setUsuario((data as Usuario | null) ?? null);
  };

  const logout = async () => {
    if (supabase) await supabase.auth.signOut();
    localStorage.removeItem(KEY_LOGIN_AT);
    setSession(null);
    setUsuario(null);
  };

  const setDuracionSesion = (d: DuracionSesion) => {
    setDuracionSesionState(d);
    localStorage.setItem(KEY_DURACION, d);
    if (d === 'siempre') localStorage.removeItem(KEY_LOGIN_AT);
    else if (!localStorage.getItem(KEY_LOGIN_AT)) localStorage.setItem(KEY_LOGIN_AT, String(Date.now()));
  };

  const login = async (email: string, password: string): Promise<AuthResult> => {
    if (!supabase) return { ok: false, error: 'Supabase no está configurado' };
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error) return { ok: false, error: error.message };
    localStorage.setItem(KEY_LOGIN_AT, String(Date.now()));
    return { ok: true };
  };

  const signup = async (email: string, password: string, nombre: string): Promise<AuthResult> => {
    if (!supabase) return { ok: false, error: 'Supabase no está configurado' };
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: { nombre: nombre.trim(), registro_pendiente: true },
        emailRedirectTo: window.location.origin,
      },
    });
    if (error) return { ok: false, error: error.message };
    if (!data.user) return { ok: false, error: 'No se pudo crear la cuenta' };

    if (!data.session) {
      // El proyecto de Supabase pide confirmar el correo antes de dar sesión
      return { ok: true, requiereConfirmacion: true };
    }

    localStorage.setItem(KEY_LOGIN_AT, String(Date.now()));
    return { ok: true };
  };

  const solicitarRecuperacion = async (email: string): Promise<AuthResult> => {
    if (!supabase) return { ok: false, error: 'Supabase no está configurado' };
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: window.location.origin,
    });
    if (error) return { ok: false, error: error.message };
    return { ok: true };
  };

  const actualizarPassword = async (password: string): Promise<AuthResult> => {
    if (!supabase) return { ok: false, error: 'Supabase no está configurado' };
    const { error } = await supabase.auth.updateUser({ password });
    if (error) return { ok: false, error: error.message };
    setRecuperando(false);
    return { ok: true };
  };

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      if (data.session) cargarUsuario(data.session.user);
      setLoading(false);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((event, s) => {
      if (authPausedRef.current) return;
      if (event === 'PASSWORD_RECOVERY') setRecuperando(true);
      setSession(s);
      // Fuera del callback: llamar a Supabase dentro de él puede bloquear la sesión
      if (s) setTimeout(() => cargarUsuario(s.user), 0);
      else setUsuario(null);
    });

    return () => sub.subscription.unsubscribe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Si eligió "1 hora", cierra la sesión sola cuando se cumple
  useEffect(() => {
    if (!session || duracionSesion !== '1h') return;
    const loginAt = Number(localStorage.getItem(KEY_LOGIN_AT) ?? Date.now());
    const restante = UNA_HORA_MS - (Date.now() - loginAt);
    if (restante <= 0) {
      logout();
      return;
    }
    const timer = setTimeout(() => logout(), restante);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session, duracionSesion]);

  const rol = usuario?.rol ?? null;

  return (
    <AuthContext.Provider
      value={{
        isUnlocked: !isSupabaseConfigured || Boolean(session),
        loading,
        authId: usuario?.auth_id ?? null,
        nombre: usuario?.nombre ?? null,
        rol,
        puedeEditar: rol === 'admin' || rol === 'editor',
        esAdmin: rol === 'admin',
        esEmisor: usuario?.es_emisor ?? false,
        duracionSesion,
        setDuracionSesion,
        login,
        signup,
        logout,
        pauseAuthListener,
        resumeAuthListener,
        recuperando,
        solicitarRecuperacion,
        actualizarPassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
