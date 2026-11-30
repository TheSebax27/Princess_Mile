import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AppLayout } from './components/layout/AppLayout';
import { Login } from './pages/Login';
import { Home } from './pages/Home';
import { Messages } from './pages/Messages';
import { Gallery } from './pages/Gallery';
import { Playlist } from './pages/Playlist';
import { Audios } from './pages/Audios';
import { AboutHer } from './pages/AboutHer';
import { Timeline } from './pages/Timeline';
import { Planes } from './pages/Planes';
import { Secret } from './pages/Secret';
import { NuestroMundo } from './pages/NuestroMundo';
import { LibroDeseos } from './pages/LibroDeseos';
import { RecuerdaAElla } from './pages/RecuerdaAElla';
import { Companeros } from './pages/Companeros';
import { Retos } from './pages/Retos';
import { AlbumVoces } from './pages/AlbumVoces';
import { PeliculasSeries } from './pages/PeliculasSeries';
import { MuroPostIts } from './pages/MuroPostIts';
import { Comparador } from './pages/Comparador';
import { Logros } from './pages/Logros';
import { Settings } from './pages/Settings';

function Gate() {
  const { isUnlocked, loading } = useAuth();

  if (loading) return null;
  if (!isUnlocked) return <Login />;

  return (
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
