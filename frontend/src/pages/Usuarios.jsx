// Gestión de usuarios: solo el admin entra aquí
import { useState } from 'react';
import Swal from 'sweetalert2';
import { Search } from 'lucide-react';
import useAuth from '../hooks/useAuth';
import useListado from '../hooks/useListado';
import * as usuariosService from '../services/usuariosService';
import { obtenerMensajeError } from '../services/api';
import { formatearFecha } from '../utils/formato';
import EncabezadoPagina from '../components/EncabezadoPagina';
import FilaMensaje from '../components/FilaMensaje';
import AccionesFila from '../components/AccionesFila';
import Paginacion from '../components/Paginacion';
import Modal from '../components/Modal';
import Avatar from '../components/Avatar';
import RoleBadge from '../components/RoleBadge';
import UsuarioForm from '../components/UsuarioForm';

function Usuarios() {
  const { usuario: sesion, actualizarSesion } = useAuth();
  const listado = useListado(usuariosService.listar, { rol: '' });

  const [modalAbierto, setModalAbierto] = useState(false);
  const [editando, setEditando] = useState(null);
  const [guardando, setGuardando] = useState(false);

  function abrirNuevo() {
    setEditando(null);
    setModalAbierto(true);
  }

  async function abrirEditar(id) {
    try {
      const usuario = await usuariosService.obtener(id);
      setEditando(usuario);
      setModalAbierto(true);
    } catch (error) {
      Swal.fire('Error', obtenerMensajeError(error), 'error');
    }
  }

  function cerrarModal() {
    setModalAbierto(false);
    setEditando(null);
  }

  async function guardar(datos) {
    const confirmacion = await Swal.fire({
      title: editando ? '¿Guardar cambios?' : '¿Guardar registro?',
      text: editando ? `Se actualizarán los datos de ${datos.usuario}.` : `Se creará el usuario ${datos.usuario} con rol ${datos.rol}.`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#2563eb',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Sí, guardar',
      cancelButtonText: 'Cancelar',
    });
    if (!confirmacion.isConfirmed) return;

    setGuardando(true);
    try {
      const respuesta = editando
        ? await usuariosService.actualizar(editando.id, datos)
        : await usuariosService.crear(datos);

      // Si el admin cambió sus propios datos, se actualiza el encabezado
      if (editando && editando.id === sesion.id) {
        actualizarSesion({ usuario: datos.usuario, imagen: datos.imagen });
      }

      Swal.fire('Guardado', respuesta.message, 'success');
      cerrarModal();
      listado.recargar();
    } catch (error) {
      Swal.fire('Error', obtenerMensajeError(error), 'error');
    } finally {
      setGuardando(false);
    }
  }

  const confirmarEliminar = async (id, nombre) => {
    const resultado = await Swal.fire({
      title: '¿Estás seguro?',
      text: `¿Seguro que deseas eliminar el usuario ${nombre}? Esta acción no se puede deshacer.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar',
    });

    if (resultado.isConfirmed) {
      try {
        await usuariosService.eliminar(id);
        Swal.fire('Eliminado', 'El usuario fue eliminado correctamente.', 'success');
        listado.recargar();
      } catch (error) {
        Swal.fire('Error', obtenerMensajeError(error), 'error');
      }
    }
  };

  return (
    <div>
      <EncabezadoPagina
        titulo="Usuarios"
        descripcion="Cuentas con acceso al sistema y su rol"
        textoBoton="Nuevo usuario"
        onNuevo={abrirNuevo}
        mostrarBoton
      />

      <div className="rounded-lg bg-white shadow-sm ring-1 ring-slate-200">
        <div className="flex flex-col gap-3 border-b border-slate-200 p-4 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              value={listado.busqueda}
              onChange={(e) => listado.cambiarBusqueda(e.target.value)}
              placeholder="Buscar por usuario"
              className="input pl-9"
            />
          </div>
          <select value={listado.filtros.rol} onChange={(e) => listado.cambiarFiltro('rol', e.target.value)} className="input sm:w-52">
            <option value="">Todos los roles</option>
            <option value="admin">Administrador</option>
            <option value="moderador">Moderador</option>
            <option value="usuario">Usuario</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="px-4 py-3 font-medium">Usuario</th>
                <th className="px-4 py-3 font-medium">Rol</th>
                <th className="px-4 py-3 font-medium">Creado</th>
                <th className="px-4 py-3 text-right font-medium">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {listado.cargando && listado.registros.length === 0 && <FilaMensaje columnas={4} texto="Cargando..." />}
              {!listado.cargando && listado.registros.length === 0 && <FilaMensaje columnas={4} texto="No se encontraron usuarios" />}
              {listado.registros.map((usuario) => (
                <tr key={usuario.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <Avatar imagen={usuario.imagen} nombre={usuario.usuario} tamano="sm" />
                      <span className="font-medium text-slate-800">
                        {usuario.usuario}
                        {usuario.id === sesion.id && <span className="ml-1 text-xs text-slate-500">(tú)</span>}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <RoleBadge rol={usuario.rol} />
                  </td>
                  <td className="px-4 py-3">{formatearFecha(usuario.creado_en)}</td>
                  <td className="px-4 py-3">
                    <AccionesFila
                      puedeEditar
                      puedeEliminar
                      bloquearEliminar={usuario.id === sesion.id}
                      onEditar={() => abrirEditar(usuario.id)}
                      onEliminar={() => confirmarEliminar(usuario.id, usuario.usuario)}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <Paginacion
          pagina={listado.pagina}
          totalPaginas={listado.totalPaginas}
          total={listado.total}
          limite={listado.limite}
          onCambiar={listado.setPagina}
        />
      </div>

      <Modal titulo={editando ? 'Editar usuario' : 'Nuevo usuario'} abierto={modalAbierto} onCerrar={cerrarModal}>
        <UsuarioForm
          key={editando ? editando.id : 'nuevo'}
          inicial={editando}
          esPropio={editando?.id === sesion.id}
          guardando={guardando}
          onGuardar={guardar}
          onCancelar={cerrarModal}
        />
      </Modal>
    </div>
  );
}

export default Usuarios;
