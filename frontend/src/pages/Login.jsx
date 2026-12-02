// Página de inicio de sesión
import { useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { Building2, LogIn } from 'lucide-react';
import useAuth from '../hooks/useAuth';
import { obtenerMensajeError } from '../services/api';
import Campo from '../components/Campo';

function Login() {
  const { token, login } = useAuth();
  const navigate = useNavigate();
  const [parametros] = useSearchParams();

  const [datos, setDatos] = useState({ usuario: '', password: '' });
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  // Si ya hay sesión abierta, no tiene sentido mostrar el login
  if (token) {
    return <Navigate to="/dashboard" replace />;
  }

  function cambiar(evento) {
    setDatos({ ...datos, [evento.target.name]: evento.target.value });
  }

  async function enviar(evento) {
    evento.preventDefault();
    if (!datos.usuario.trim() || !datos.password) {
      setError('Escribe tu usuario y tu contraseña');
      return;
    }

    setCargando(true);
    setError('');
    try {
      await login(datos.usuario.trim(), datos.password);
      navigate('/dashboard');
    } catch (err) {
      setError(obtenerMensajeError(err));
    } finally {
      setCargando(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 p-4">
      <div className="w-full max-w-sm rounded-lg bg-white p-8 shadow-md">
        <div className="mb-6 text-center">
          <Building2 className="mx-auto h-10 w-10 text-blue-600" />
          <h1 className="mt-2 text-2xl font-bold text-slate-800">Gestión de Fincas</h1>
          <p className="text-sm text-slate-500">Inicia sesión para continuar</p>
        </div>

        {parametros.get('sesion') === 'expirada' && (
          <p className="mb-4 rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-800">
            Tu sesión expiró. Vuelve a iniciar sesión.
          </p>
        )}

        <form onSubmit={enviar} className="space-y-4" noValidate>
          <Campo etiqueta="Usuario">
            <input name="usuario" value={datos.usuario} onChange={cambiar} className="input" autoComplete="username" />
          </Campo>
          <Campo etiqueta="Contraseña">
            <input
              name="password"
              type="password"
              value={datos.password}
              onChange={cambiar}
              className="input"
              autoComplete="current-password"
            />
          </Campo>

          {error && <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

          <button type="submit" className="btn-primario w-full" disabled={cargando}>
            <LogIn className="h-4 w-4" />
            {cargando ? 'Ingresando...' : 'Iniciar sesión'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          ¿No tienes cuenta?{' '}
          <Link to="/registro" className="font-medium text-blue-600 hover:underline">
            Regístrate
          </Link>
        </p>
      </div>
    </main>
  );
}

export default Login;
