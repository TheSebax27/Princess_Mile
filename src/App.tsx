import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AppLayout } from './components/layout/AppLayout';
import { Login } from './pages/Login';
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
const Settings = lazy(() => import('./pages/Settings').then(m => ({ default: m.Settings })));

function PageLoader() {
  return (
    <div className="flex items-center justify-center py-20">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-red-bright border-t-transparent" />
    </div>
  );
}

function Gate() {
  const { isUnlocked, loading } = useAuth();

  if (loading) return null;
  if (!isUnlocked) return <Login />;

  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/mensajes" element={<Messages />} />
          <Route path="/galeria" element={<Gallery />} />
          <Route path="/playlist" element={<Playlist />} />
          <Route path="/audios" element={<Audios />} />
          <Route path="/quien-es" element={<AboutHer />} />
          <Route path="/fechas" element={<Timeline />} />
          <Route path="/planes" element={<Planes />} />
          <Route path="/secreto" element={<Secret />} />
          <Route path="/nuestro-mundo" element={<NuestroMundo />} />
          <Route path="/deseos" element={<LibroDeseos />} />
          <Route path="/recuerda" element={<RecuerdaAElla />} />
          <Route path="/companeros" element={<Companeros />} />
          <Route path="/retos" element={<Retos />} />
          <Route path="/voces" element={<AlbumVoces />} />
          <Route path="/pelis" element={<PeliculasSeries />} />
          <Route path="/muro" element={<MuroPostIts />} />
          <Route path="/comparador" element={<Comparador />} />
          <Route path="/logros" element={<Logros />} />
          <Route path="/configuracion" element={<Settings />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </Suspense>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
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
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
