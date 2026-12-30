import { useState, type FormEvent } from 'react';
import { Loader2, Eye, EyeOff, Lock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { AuthShell } from '../components/auth/AuthShell';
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
    <AuthShell>
      <h1 className="auth-title">
        <span>Casi listo</span>
        elige tu contraseña nueva
      </h1>

      <form onSubmit={handleSubmit}>
        <div className="auth-group">
          <label htmlFor="auth-nueva">Contraseña nueva</label>
          <div className="auth-field">
            <Lock size={18} />
            <input
              id="auth-nueva"
              type={showPwd ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Mínimo 6 caracteres"
              required
              minLength={6}
              autoComplete="new-password"
              autoFocus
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
        </div>

        <button type="submit" disabled={cargando} className="auth-submit">
          {cargando ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Guardar contraseña'}
        </button>
      </form>

      {error && <p className="auth-message auth-error" role="alert">{error}</p>}
    </AuthShell>
  );
}
