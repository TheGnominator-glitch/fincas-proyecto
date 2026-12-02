// Estructura de las páginas internas: menú lateral, encabezado con el usuario y contenido
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import { Building2, Home, LayoutDashboard, LogOut, Receipt, UserCog, Users } from 'lucide-react';
import useAuth from '../hooks/useAuth';
import Avatar from './Avatar';
import RoleBadge from './RoleBadge';

// Opciones del menú. "roles" indica quién puede verla; sin "roles" la ven todos.
const OPCIONES = [
  { ruta: '/dashboard', texto: 'Dashboard', icono: LayoutDashboard },
  { ruta: '/comunidades', texto: 'Comunidades', icono: Building2 },
  { ruta: '/propietarios', texto: 'Propietarios', icono: Users },
  { ruta: '/propiedades', texto: 'Propiedades', icono: Home },
  { ruta: '/recibos', texto: 'Recibos', icono: Receipt },
  { ruta: '/usuarios', texto: 'Usuarios', icono: UserCog, roles: ['admin'] },
];

function Layout() {
  const { usuario, logout } = useAuth();
  const navigate = useNavigate();

  const opcionesVisibles = OPCIONES.filter((opcion) => !opcion.roles || opcion.roles.includes(usuario.rol));

  async function cerrarSesion() {
    const resultado = await Swal.fire({
      title: '¿Cerrar sesión?',
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#2563eb',
      confirmButtonText: 'Sí, salir',
      cancelButtonText: 'Cancelar',
    });
    if (resultado.isConfirmed) {
      logout();
      navigate('/login');
    }
  }

  // Estilo del enlace según si es la página actual
  function claseEnlace({ isActive }) {
    const base = 'flex items-center gap-3 whitespace-nowrap rounded-md px-3 py-2 text-sm font-medium';
    return isActive ? `${base} bg-blue-600 text-white` : `${base} text-slate-300 hover:bg-slate-800 hover:text-white`;
  }

  return (
    <div className="min-h-screen bg-slate-100 md:flex">
      {/* Menú: barra lateral en pantallas grandes, fila superior en celulares */}
      <aside className="bg-slate-900 md:min-h-screen md:w-60 md:shrink-0">
        <div className="flex items-center gap-2 px-4 py-4 text-white">
          <Building2 className="h-6 w-6 text-blue-400" />
          <span className="text-lg font-bold">Gestión de Fincas</span>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-3 pb-3 md:flex-col md:pb-0">
          {opcionesVisibles.map(({ ruta, texto, icono: Icono }) => (
            <NavLink key={ruta} to={ruta} className={claseEnlace}>
              <Icono className="h-5 w-5" />
              {texto}
            </NavLink>
          ))}
        </nav>
      </aside>

      <div className="flex-1">
        {/* Encabezado con el usuario y el botón de salir, visible en todas las páginas */}
        <header className="flex items-center justify-end gap-3 border-b border-slate-200 bg-white px-4 py-3 sm:px-6">
          <Avatar imagen={usuario.imagen} nombre={usuario.usuario} />
          <div className="text-right sm:text-left">
            <p className="text-sm font-semibold text-slate-800">{usuario.usuario}</p>
            <RoleBadge rol={usuario.rol} />
          </div>
          <button type="button" onClick={cerrarSesion} className="btn-secundario ml-2">
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:inline">Cerrar sesión</span>
          </button>
        </header>

        <main className="p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default Layout;
