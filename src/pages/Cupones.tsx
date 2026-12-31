import { useState, type FormEvent } from 'react';
import { Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { SectionTitle } from '../components/ui/GlassCard';
import { useConfirm } from '../components/ui/ConfirmProvider';
import { useAuth } from '../context/AuthContext';
import { useCupones } from '../hooks/useCupones';
import type { Cupon } from '../types';
import './cupones.css';

type Estado = 'disponible' | 'canjeado' | 'expirado';

const CAMPO =
  'w-full rounded-xl border border-border bg-panel/70 px-4 py-3 text-sm text-white placeholder:text-text-muted focus:border-red/60 focus:outline-none';

function estadoDe(cupon: Cupon): Estado {
  if (cupon.canjeado_en) return 'canjeado';
  const hoy = new Date().toLocaleDateString('en-CA'); // AAAA-MM-DD en hora local
  return cupon.vence && cupon.vence < hoy ? 'expirado' : 'disponible';
}

function fecha(valor: string) {
  return new Date(valor.length === 10 ? `${valor}T00:00` : valor).toLocaleDateString('es-CO', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function Cupones() {
  const { cupones, loading, error, add, canjear, remove } = useCupones();
  const { esEmisor, puedeEditar } = useAuth();
  const confirm = useConfirm();
  const [titulo, setTitulo] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [vence, setVence] = useState('');
  const [guardando, setGuardando] = useState(false);

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault();
    if (!titulo.trim()) return;
    setGuardando(true);
    const ok = await add(titulo.trim(), descripcion.trim(), vence);
    setGuardando(false);
    if (!ok) { toast.error('No se pudo crear el cupón'); return; }
    toast.success('Cupón creado');
    setTitulo('');
    setDescripcion('');
    setVence('');
  };

  const handleCanjear = async (cupon: Cupon) => {
    const si = await confirm({
      title: 'Canjear cupón',
      message: `¿Quieres usar "${cupon.titulo}" ahora? Solo sirve una vez.`,
      confirmLabel: 'Canjear',
      danger: false,
    });
    if (!si) return;
    if (await canjear(cupon.id)) toast.success('Cupón canjeado. Te lo tienen que cumplir 💌');
    else toast.error('No se pudo canjear');
  };

  const handleBorrar = async (cupon: Cupon) => {
    const si = await confirm({ message: `¿Eliminar el cupón "${cupon.titulo}"? No se puede deshacer.` });
    if (!si) return;
    if (await remove(cupon.id)) toast.success('Eliminado');
    else toast.error('No se pudo eliminar');
  };

  const grupos: { estado: Estado; titulo: string }[] = [
    { estado: 'disponible', titulo: 'Disponibles' },
    { estado: 'canjeado', titulo: 'Canjeados' },
    { estado: 'expirado', titulo: 'Expirados' },
  ];

  return (
    <div>
      <SectionTitle
        eyebrow="Para cobrar cuando quieras"
        title="Cupones"
        subtitle="Cada cupón se usa una sola vez y se cumple sin excusas."
      />

      {error && (
        <p className="glass mb-6 rounded-2xl p-5 text-sm text-text-muted">
          No se pudieron cargar los cupones. Si es la primera vez, falta correr
          supabase/agregar_cupones_reclamos.sql.
        </p>
      )}

      {esEmisor && (
        <form onSubmit={handleAdd} className="glass mb-8 grid gap-3 rounded-2xl p-5 sm:grid-cols-2">
          <input value={titulo} onChange={(e) => setTitulo(e.target.value)} placeholder="Vale por…" aria-label="Título del cupón" required maxLength={60} className={CAMPO} />
          <input value={descripcion} onChange={(e) => setDescripcion(e.target.value)} placeholder="Condiciones (opcional)" aria-label="Condiciones" maxLength={140} className={CAMPO} />
          <label className="text-xs text-text-muted">
            Vence (opcional)
            <input type="date" value={vence} onChange={(e) => setVence(e.target.value)} min={new Date().toLocaleDateString('en-CA')} className={`${CAMPO} mt-1 [color-scheme:dark]`} />
          </label>
          <button type="submit" disabled={guardando} className="self-end rounded-xl bg-gradient-to-r from-red-dark to-red px-4 py-3 text-sm font-semibold disabled:opacity-60">
            {guardando ? 'Creando…' : 'Crear cupón'}
          </button>
        </form>
      )}

      {!loading && !error && cupones.length === 0 && (
        <p className="glass rounded-2xl p-10 text-center text-sm text-text-muted">Todavía no hay cupones.</p>
      )}

      {grupos.map((grupo) => {
        const lista = cupones.filter((c) => estadoDe(c) === grupo.estado);
        if (lista.length === 0) return null;
        return (
          <section key={grupo.estado} className="mb-10">
            <h3 className="mb-4 text-xs font-semibold uppercase tracking-[0.15em] text-text-muted">
              {grupo.titulo} ({lista.length})
            </h3>
            <div className="cupones-lista">
              {lista.map((cupon) => (
                <article key={cupon.id} className={grupo.estado === 'disponible' ? 'cupon' : 'cupon cupon-usado'}>
                  <div className="cupon-cuerpo">
                    <span className="cupon-vale">Vale por</span>
                    <h4 className="cupon-titulo font-display">{cupon.titulo}</h4>
                    {cupon.descripcion && <p className="cupon-texto">{cupon.descripcion}</p>}
                    <span className="cupon-fecha">
                      {cupon.canjeado_en
                        ? `Canjeado el ${fecha(cupon.canjeado_en)}`
                        : cupon.vence
                          ? `${grupo.estado === 'expirado' ? 'Venció' : 'Vence'} el ${fecha(cupon.vence)}`
                          : 'Sin vencimiento'}
                    </span>
                  </div>
                  <div className="cupon-talon">
                    <span className="cupon-numero">N.º {String(cupones.indexOf(cupon) + 1).padStart(3, '0')}</span>
                    {grupo.estado === 'disponible' && !esEmisor && puedeEditar && (
                      <button type="button" onClick={() => handleCanjear(cupon)} className="cupon-canjear">Canjear</button>
                    )}
                    {esEmisor && (
                      <button type="button" onClick={() => handleBorrar(cupon)} className="cupon-borrar" aria-label={`Eliminar ${cupon.titulo}`}>
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                  {grupo.estado !== 'disponible' && <span className="cupon-sello">{grupo.estado}</span>}
                </article>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
