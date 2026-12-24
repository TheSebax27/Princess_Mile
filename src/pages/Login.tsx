import { useState, type FormEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Loader2, Eye, EyeOff, User, Lock, ArrowRight, Fingerprint } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { AnimatedBackground } from '../components/ui/AnimatedBackground';
import { traducirErrorAuth } from '../lib/authErrors';

export function Login() {
  const { login, signup, solicitarRecuperacion } = useAuth();
  const [modo, setModo] = useState<'entrar' | 'crear'>('entrar');
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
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
      setError('Escribí tu correo arriba primero.');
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
    <div className="login-stage">
      <AnimatedBackground />

      <motion.div
        initial={{ opacity: 0, y: 28, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.9, ease: [0.2, 0.8, 0.2, 1], delay: 0.15 }}
        className="login-card"
      >
        {/* Icon ring con heartbeat */}
        <div className="icon-ring">
          <svg viewBox="0 0 24 24" fill="#ff2d3a" className="icon-ring-heart">
            <path d="M12 21s-6.7-4.35-9.3-8.1C.9 10.2 1.4 6.6 4.3 5c2.2-1.2 4.7-.5 6.2 1.4l1.5 1.9 1.5-1.9C15 4.5 17.5 3.8 19.7 5c2.9 1.6 3.4 5.2 1.6 7.9C18.7 16.65 12 21 12 21z" />
          </svg>
        </div>

        <h1 className="font-display text-[34px] font-bold tracking-[0.2px] text-[#f3ede9] sm:text-4xl">
          princesa-Mile
        </h1>

        {/* Divider diamante */}
        <div className="login-divider">
          <span className="login-divider-line" />
          <span className="login-divider-diamond" />
          <span className="login-divider-line" />
        </div>

        <p className="mb-7 text-[14.5px] leading-relaxed text-[#9c9096]">
          Un lugar donde cada recuerdo<br />encuentra su espacio.
        </p>

        <form onSubmit={handleSubmit} className="w-full text-left">
          <AnimatePresence initial={false}>
            {modo === 'crear' && (
              <motion.div
                key="nombre"
                initial={{ opacity: 0, height: 0, marginBottom: 0 }}
                animate={{ opacity: 1, height: 'auto', marginBottom: 16 }}
                exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                className="login-field-wrap"
              >
                <div className="login-field">
                  <span className="login-field-icon-left">
                    <User size={17} />
                  </span>
                  <input
                    type="text"
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                    placeholder="tu nombre"
                    required
                    autoComplete="name"
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="login-field mb-4">
            <span className="login-field-icon-left">
              <User size={17} />
            </span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="tu correo electrónico"
              required
              autoComplete="username"
            />
          </div>

          <div className="login-field mb-4">
            <span className="login-field-icon-left">
              <Lock size={17} />
            </span>
            <input
              type={showPwd ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              required
              minLength={6}
              autoComplete={modo === 'entrar' ? 'current-password' : 'new-password'}
            />
            <button
              type="button"
              onClick={() => setShowPwd(!showPwd)}
              className="login-field-icon-right"
              tabIndex={-1}
            >
              {showPwd ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          {modo === 'entrar' && (
            <button
              type="button"
              onClick={handleRecuperar}
              disabled={enviandoRecuperacion}
              className="mb-4 -mt-1 block text-[12.5px] text-[#9c9096] underline hover:text-[#ff6b74] disabled:opacity-60"
            >
              {enviandoRecuperacion ? 'Enviando...' : '¿Olvidaste tu contraseña?'}
            </button>
          )}

          <button type="submit" disabled={cargando} className="btn-enter">
            {cargando ? (
              <Loader2 className="h-[17px] w-[17px] animate-spin" />
            ) : (
              <>
                {modo === 'entrar' ? 'Entrar' : 'Crear cuenta'}
                <ArrowRight size={17} />
              </>
            )}
          </button>
        </form>

        {error && (
          <motion.p
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-3 text-center text-xs text-[#ff3b48]"
          >
            {error}
          </motion.p>
        )}
        {info && (
          <motion.p
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-3 text-center text-xs text-[#9c9096]"
          >
            {info}
          </motion.p>
        )}

        {/* Separador "o" */}
        <div className="login-or-divider">
          <span className="login-or-line" /> o <span className="login-or-line" />
        </div>

        {/* Fingerprint */}
        <button type="button" className="login-fingerprint" title="Ingresar con huella">
          <Fingerprint size={24} />
        </button>

        <p className="text-center text-[13.5px] text-[#9c9096]">
          {modo === 'entrar' ? '¿No tenés cuenta? ' : '¿Ya tenés cuenta? '}
          <button onClick={cambiarModo} className="font-medium text-[#ff3b48] underline hover:text-[#ff6b74]">
            {modo === 'entrar' ? 'Crea una' : 'Entrá'}
          </button>
        </p>
      </motion.div>
    </div>
  );
}
