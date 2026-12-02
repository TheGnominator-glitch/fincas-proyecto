// Rutas de la aplicación
import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import useAuth from './hooks/useAuth';
import Login from './pages/Login';
import Registro from './pages/Registro';
import Dashboard from './pages/Dashboard';
import Comunidades from './pages/Comunidades';
import Propietarios from './pages/Propietarios';
import Propiedades from './pages/Propiedades';
import Recibos from './pages/Recibos';
import Usuarios from './pages/Usuarios';

function App() {
  const { token } = useAuth();

  return (
    <Routes>
      {/* Páginas públicas */}
      <Route path="/login" element={<Login />} />
      <Route path="/registro" element={<Registro />} />

      {/* Páginas que necesitan sesión, todas dentro del Layout */}
      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/comunidades" element={<Comunidades />} />
          <Route path="/propietarios" element={<Propietarios />} />
          <Route path="/propiedades" element={<Propiedades />} />
          <Route path="/recibos" element={<Recibos />} />
          <Route
            path="/usuarios"
            element={
              <ProtectedRoute roles={['admin']}>
                <Usuarios />
              </ProtectedRoute>
            }
          />
        </Route>
      </Route>

      {/* Cualquier otra dirección */}
      <Route path="*" element={<Navigate to={token ? '/dashboard' : '/login'} replace />} />
    </Routes>
  );
}

export default App;
