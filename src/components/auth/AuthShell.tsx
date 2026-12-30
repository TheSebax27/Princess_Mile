import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { Heart } from 'lucide-react';
import espacio from '../../assets/login/espacio.svg';
import espacioMovil from '../../assets/login/espacio-movil.svg';
import './auth.css';

export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div className="auth">
      <picture className="auth-art">
        <source media="(min-width: 900px)" srcSet={espacio} />
        <img src={espacioMovil} alt="" />
      </picture>

      <div className="auth-brand">
        <Heart fill="currentColor" />
        Princesa Mile
      </div>

      <p className="auth-claim">Juntos desde el 14 de mayo de 2026</p>

      <motion.main
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }}
        className="auth-panel"
      >
        {children}
      </motion.main>
    </div>
  );
}
