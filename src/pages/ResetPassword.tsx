import { useState, type FormEvent } from 'react';
import { motion } from 'framer-motion';
import { Loader2, Eye, EyeOff, Lock, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { AnimatedBackground } from '../components/ui/AnimatedBackground';
import { traducirErrorAuth } from '../lib/authErrors';

export function ResetPassword() {
  const { actualizarPassword } = useAuth();
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cargando, setCargando] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres.');
      return;
    }
    setCargando(true);
    try {
      const res = await actualizarPassword(password);
      if (!res.ok) setError(traducirErrorAuth(res.error ?? 'Algo salió mal'));
    } catch (err) {
      setError(traducirErrorAuth(err instanceof Error ? err.message : 'Error inesperado'));
    } finally {
      setCargando(false);
    }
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
        <div className="icon-ring">
          <Lock size={28} color="#ff2d3a" />
        </div>

        <h1 className="font-display text-[28px] font-bold tracking-[0.2px] text-[#f3ede9] sm:text-[32px]">
          Nueva contraseña
        </h1>

        <div className="login-divider">
          <span className="login-divider-line" />
          <span className="login-divider-diamond" />
          <span className="login-divider-line" />
        </div>

        <p className="mb-7 text-[14.5px] leading-relaxed text-[#9c9096]">
          Elegí una contraseña nueva para tu cuenta.
        </p>

        <form onSubmit={handleSubmit} className="w-full text-left">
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
              autoComplete="new-password"
              autoFocus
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

          <button type="submit" disabled={cargando} className="btn-enter">
            {cargando ? (
              <Loader2 className="h-[17px] w-[17px] animate-spin" />
            ) : (
              <>
                Guardar contraseña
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
      </motion.div>
    </div>
  );
}
