import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ConfirmProvider } from './components/ui/ConfirmProvider';
import { AppLayout } from './components/layout/AppLayout';
import { Login } from './pages/Login';
import { ResetPassword } from './pages/ResetPassword';
import { Home } from './pages/Home';

const Messages = lazy(() => import('./pages/Messages').then(m => ({ default: m.Messages })));
const Gallery = lazy(() => import('./pages/Gallery').then(m => ({ default: m.Gallery })));
const Playlist = lazy(() => import('./pages/Playlist').then(m => ({ default: m.Playlist })));
const Audios = lazy(() => import('./pages/Audios').then(m => ({ default: m.Audios })));
const AboutHer = lazy(() => import('./pages/AboutHer').then(m => ({ default: m.AboutHer })));
const Timeline = lazy(() => import('./pages/Timeline').then(m => ({ default: m.Timeline })));
const Planes = lazy(() => import('./pages/Planes').then(m => ({ default: m.Planes })));
const Secret = lazy(() => import('./pages/Secret').then(m => ({ default: m.Secret })));
const NuestroMundo = lazy(() => import('./pages/NuestroMundo').then(m => ({ default: m.NuestroMundo })));
const LibroDeseos = lazy(() => import('./pages/LibroDeseos').then(m => ({ default: m.LibroDeseos })));
const RecuerdaAElla = lazy(() => import('./pages/RecuerdaAElla').then(m => ({ default: m.RecuerdaAElla })));
const Companeros = lazy(() => import('./pages/Companeros').then(m => ({ default: m.Companeros })));
const Retos = lazy(() => import('./pages/Retos').then(m => ({ default: m.Retos })));
const AlbumVoces = lazy(() => import('./pages/AlbumVoces').then(m => ({ default: m.AlbumVoces })));
const PeliculasSeries = lazy(() => import('./pages/PeliculasSeries').then(m => ({ default: m.PeliculasSeries })));
const MuroPostIts = lazy(() => import('./pages/MuroPostIts').then(m => ({ default: m.MuroPostIts })));
const Comparador = lazy(() => import('./pages/Comparador').then(m => ({ default: m.Comparador })));
const Logros = lazy(() => import('./pages/Logros').then(m => ({ default: m.Logros })));
const Citas100 = lazy(() => import('./pages/Citas100').then(m => ({ default: m.Citas100 })));
const Cupones = lazy(() => import('./pages/Cupones').then(m => ({ default: m.Cupones })));
const Settings = lazy(() => import('./pages/Settings').then(m => ({ default: m.Settings })));

function PageLoader() {
  return (
    <div className="flex items-center justify-center py-20">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-red-bright border-t-transparent" />
    </div>
  );
}

function Gate() {
  const { isUnlocked, loading, recuperando } = useAuth();

  if (loading) return null;
  if (recuperando) return <ResetPassword />;
  if (!isUnlocked) return <Login />;

  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/mensajes" element={<Suspense fallback={<PageLoader />}><Messages /></Suspense>} />
        <Route path="/galeria" element={<Suspense fallback={<PageLoader />}><Gallery /></Suspense>} />
        <Route path="/playlist" element={<Suspense fallback={<PageLoader />}><Playlist /></Suspense>} />
        <Route path="/audios" element={<Suspense fallback={<PageLoader />}><Audios /></Suspense>} />
        <Route path="/quien-es" element={<Suspense fallback={<PageLoader />}><AboutHer /></Suspense>} />
        <Route path="/fechas" element={<Suspense fallback={<PageLoader />}><Timeline /></Suspense>} />
        <Route path="/planes" element={<Suspense fallback={<PageLoader />}><Planes /></Suspense>} />
        <Route path="/secreto" element={<Suspense fallback={<PageLoader />}><Secret /></Suspense>} />
        <Route path="/nuestro-mundo" element={<Suspense fallback={<PageLoader />}><NuestroMundo /></Suspense>} />
        <Route path="/deseos" element={<Suspense fallback={<PageLoader />}><LibroDeseos /></Suspense>} />
        <Route path="/recuerda" element={<Suspense fallback={<PageLoader />}><RecuerdaAElla /></Suspense>} />
        <Route path="/companeros" element={<Suspense fallback={<PageLoader />}><Companeros /></Suspense>} />
        <Route path="/retos" element={<Suspense fallback={<PageLoader />}><Retos /></Suspense>} />
        <Route path="/voces" element={<Suspense fallback={<PageLoader />}><AlbumVoces /></Suspense>} />
        <Route path="/pelis" element={<Suspense fallback={<PageLoader />}><PeliculasSeries /></Suspense>} />
        <Route path="/muro" element={<Suspense fallback={<PageLoader />}><MuroPostIts /></Suspense>} />
        <Route path="/comparador" element={<Suspense fallback={<PageLoader />}><Comparador /></Suspense>} />
        <Route path="/logros" element={<Suspense fallback={<PageLoader />}><Logros /></Suspense>} />
        <Route path="/citas" element={<Suspense fallback={<PageLoader />}><Citas100 /></Suspense>} />
        <Route path="/cupones" element={<Suspense fallback={<PageLoader />}><Cupones /></Suspense>} />
        <Route path="/configuracion" element={<Suspense fallback={<PageLoader />}><Settings /></Suspense>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ConfirmProvider>
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                background: '#151515',
                color: '#fff',
                border: '1px solid #242424',
              },
            }}
          />
          <Gate />
        </ConfirmProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
