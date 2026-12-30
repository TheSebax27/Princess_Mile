import { useRef, useState, type FormEvent } from 'react';
import { Loader2, Eye, EyeOff, User, Lock, Mail, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { AuthShell } from '../components/auth/AuthShell';
import { traducirErrorAuth } from '../lib/authErrors';

export function Login() {
  const { login, signup, solicitarRecuperacion } = useAuth();
  const [modo, setModo] = useState<'entrar' | 'crear'>('entrar');
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  // Supabase devuelve en la URL el motivo cuando un enlace del correo ya no sirve
  const [error, setError] = useState<string | null>(() => {
    const motivo = new URLSearchParams(window.location.hash.slice(1)).get('error_description');
    return motivo ? traducirErrorAuth(motivo) : null;
  });
  const [info, setInfo] = useState<string | null>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const [cargando, setCargando] = useState(false);
  const [enviandoRecuperacion, setEnviandoRecuperacion] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setCargando(true);
    try {
      const res = modo === 'entrar' ? await login(email, password) : await signup(email, password, nombre);
      if (!res.ok) setError(traducirErrorAuth(res.error ?? 'Algo salió mal'));
      else if (res.requiereConfirmacion) setInfo('Revisa tu correo para confirmar la cuenta antes de entrar.');
    } catch (err) {
      setError(traducirErrorAuth(err instanceof Error ? err.message : 'Error inesperado al iniciar sesión'));
    } finally {
      setCargando(false);
    }
  };

  const handleRecuperar = async () => {
    if (!email.trim()) {
      setError('Escribe tu correo y vuelve a tocar “¿La olvidaste?”.');
      emailRef.current?.focus();
      return;
    }
    setError(null);
    setInfo(null);
    setEnviandoRecuperacion(true);
    try {
      const res = await solicitarRecuperacion(email);
      if (res.ok) setInfo('Te enviamos un correo con un enlace para elegir una contraseña nueva.');
      else setError(traducirErrorAuth(res.error ?? 'No se pudo enviar el correo'));
    } catch (err) {
      setError(traducirErrorAuth(err instanceof Error ? err.message : 'Error inesperado'));
    } finally {
      setEnviandoRecuperacion(false);
    }
  };

  const cambiarModo = () => {
    setModo(modo === 'entrar' ? 'crear' : 'entrar');
    setError(null);
    setInfo(null);
  };

  return (
    <AuthShell>
      <h1 className="auth-title">
        <span>Bienvenido/a</span>
        a la página de una princesa
      </h1>

      <form onSubmit={handleSubmit}>
        {modo === 'crear' && (
          <div className="auth-group">
            <label htmlFor="auth-nombre">Tu nombre</label>
            <div className="auth-field">
              <User size={18} />
              <input
                id="auth-nombre"
                type="text"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                placeholder="¿Cómo te llamas?"
                required
                autoComplete="name"
              />
            </div>
          </div>
        )}

        <div className="auth-group">
          <label htmlFor="auth-correo">Correo</label>
          <div className="auth-field">
            <Mail size={18} />
            <input
              ref={emailRef}
              id="auth-correo"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="tucorreo@gmail.com"
              required
              autoComplete="username"
            />
          </div>
        </div>

        <div className="auth-group">
          <label htmlFor="auth-clave">Contraseña</label>
          <div className="auth-field">
            <Lock size={18} />
            <input
              id="auth-clave"
              type={showPwd ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={modo === 'entrar' ? 'Tu contraseña' : 'Mínimo 6 caracteres'}
              required
              minLength={6}
              autoComplete={modo === 'entrar' ? 'current-password' : 'new-password'}
            />
            <button
              type="button"
              onClick={() => setShowPwd(!showPwd)}
              className="auth-eye"
              aria-label={showPwd ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            >
              {showPwd ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          {modo === 'entrar' && (
            <button type="button" onClick={handleRecuperar} disabled={enviandoRecuperacion} className="auth-link">
              {enviandoRecuperacion ? 'Enviando el correo...' : '¿La olvidaste?'}
            </button>
          )}
        </div>

        <button type="submit" disabled={cargando} className="auth-submit">
          {cargando ? (
            <Loader2 className="h-5 w-5 animate-spin" />
          ) : (
            <>
              {modo === 'entrar' ? 'Entrar' : 'Crear mi cuenta'}
              <ArrowRight size={18} />
            </>
          )}
        </button>
      </form>

      {error && <p className="auth-message auth-error" role="alert">{error}</p>}
      {info && <p className="auth-message auth-info" role="status">{info}</p>}

      <p className="auth-switch">{modo === 'entrar' ? '¿Es tu primera vez aquí?' : '¿Ya tienes cuenta?'}</p>
      <button type="button" onClick={cambiarModo} className="auth-secondary">
        {modo === 'entrar' ? 'Crear una cuenta' : 'Volver a entrar'}
      </button>
    </AuthShell>
  );
}
