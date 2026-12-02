// Protege rutas: sin sesión manda al login, y con un rol no permitido manda al dashboard
import { Navigate, Outlet } from 'react-router-dom';
import useAuth from '../hooks/useAuth';

function ProtectedRoute({ roles, children }) {
  const { token, usuario } = useAuth();

  if (!token || !usuario) {
    return <Navigate to="/login" replace />;
  }
  if (roles && !roles.includes(usuario.rol)) {
    return <Navigate to="/dashboard" replace />;
  }
  // Puede envolver un componente (children) o un grupo de rutas (Outlet)
  return children ? children : <Outlet />;
}

export default ProtectedRoute;
