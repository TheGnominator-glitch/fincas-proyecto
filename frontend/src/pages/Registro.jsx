// Página de registro: crea cuentas con rol "usuario" (solo lectura)
import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import { UserPlus } from 'lucide-react';
import useAuth from '../hooks/useAuth';
import * as authService from '../services/authService';
import { obtenerMensajeError } from '../services/api';
import Campo from '../components/Campo';
import Avatar from '../components/Avatar';

function validar(datos) {
  const errores = {};
  if (datos.usuario.trim().length < 3 || datos.usuario.trim().length > 50) {
    errores.usuario = 'El usuario debe tener entre 3 y 50 caracteres';
  }
  if (datos.password.length < 6) {
    errores.password = 'La contraseña debe tener al menos 6 caracteres';
  }
  if (datos.confirmar !== datos.password) {
    errores.confirmar = 'Las contraseñas no coinciden';
  }
  if (datos.imagen && !/^https?:\/\//.test(datos.imagen.trim())) {
    errores.imagen = 'La URL debe empezar por http:// o https://';
  }
  return errores;
}

function Registro() {
  const { token } = useAuth();
  const navigate = useNavigate();

  const [datos, setDatos] = useState({ usuario: '', password: '', confirmar: '', imagen: '' });
  const [errores, setErrores] = useState({});
  const [cargando, setCargando] = useState(false);

  if (token) {
    return <Navigate to="/dashboard" replace />;
  }

  function cambiar(evento) {
    setDatos({ ...datos, [evento.target.name]: evento.target.value });
  }

  async function enviar(evento) {
    evento.preventDefault();
    const nuevosErrores = validar(datos);
    setErrores(nuevosErrores);
    if (Object.keys(nuevosErrores).length > 0) return;

    setCargando(true);
    try {
      await authService.registrar({
        usuario: datos.usuario.trim(),
        password: datos.password,
        imagen: datos.imagen.trim() || null,
      });
      await Swal.fire('Cuenta creada', 'Ya puedes iniciar sesión con tu usuario.', 'success');
      navigate('/login');
    } catch (error) {
      Swal.fire('Error', obtenerMensajeError(error), 'error');
    } finally {
      setCargando(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 p-4">
      <div className="w-full max-w-sm rounded-lg bg-white p-8 shadow-md">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-bold text-slate-800">Crear cuenta</h1>
          <p className="text-sm text-slate-500">Las cuentas nuevas tienen acceso de solo lectura</p>
        </div>

        <form onSubmit={enviar} className="space-y-4" noValidate>
          <Campo etiqueta="Usuario" error={errores.usuario}>
            <input name="usuario" value={datos.usuario} onChange={cambiar} className="input" autoComplete="username" />
          </Campo>
          <Campo etiqueta="Contraseña" error={errores.password}>
            <input name="password" type="password" value={datos.password} onChange={cambiar} className="input" autoComplete="new-password" />
          </Campo>
          <Campo etiqueta="Confirmar contraseña" error={errores.confirmar}>
            <input name="confirmar" type="password" value={datos.confirmar} onChange={cambiar} className="input" autoComplete="new-password" />
          </Campo>
          <Campo etiqueta="URL de la foto de perfil (opcional)" error={errores.imagen}>
            <div className="flex items-center gap-3">
              <Avatar imagen={datos.imagen.trim()} nombre={datos.usuario} />
              <input name="imagen" value={datos.imagen} onChange={cambiar} className="input" placeholder="https://..." />
            </div>
          </Campo>

          <button type="submit" className="btn-primario w-full" disabled={cargando}>
            <UserPlus className="h-4 w-4" />
            {cargando ? 'Registrando...' : 'Registrarme'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          ¿Ya tienes cuenta?{' '}
          <Link to="/login" className="font-medium text-blue-600 hover:underline">
            Inicia sesión
          </Link>
        </p>
      </div>
    </main>
  );
}

export default Registro;
