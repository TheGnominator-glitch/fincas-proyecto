// Módulo CRUD de propietarios
import { useState } from 'react';
import Swal from 'sweetalert2';
import { Search } from 'lucide-react';
import useAuth from '../hooks/useAuth';
import useListado from '../hooks/useListado';
import * as propietariosService from '../services/propietariosService';
import { obtenerMensajeError } from '../services/api';
import EncabezadoPagina from '../components/EncabezadoPagina';
import FilaMensaje from '../components/FilaMensaje';
import AccionesFila from '../components/AccionesFila';
import Paginacion from '../components/Paginacion';
import Modal from '../components/Modal';
import PropietarioForm from '../components/PropietarioForm';

function Propietarios() {
  const { usuario } = useAuth();
  const puedeEditar = usuario.rol === 'admin' || usuario.rol === 'moderador';
  const puedeEliminar = usuario.rol === 'admin';

  const listado = useListado(propietariosService.listar);

  const [modalAbierto, setModalAbierto] = useState(false);
  const [editando, setEditando] = useState(null);
  const [guardando, setGuardando] = useState(false);

  function abrirNuevo() {
    setEditando(null);
    setModalAbierto(true);
  }

  async function abrirEditar(id) {
    try {
      const propietario = await propietariosService.obtener(id);
      setEditando(propietario);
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
    const nombreCompleto = `${datos.nombre} ${datos.apellidos}`;
    const confirmacion = await Swal.fire({
      title: editando ? '¿Guardar cambios?' : '¿Guardar registro?',
      text: editando ? `Se actualizarán los datos de ${nombreCompleto}.` : `Se registrará a ${nombreCompleto} como propietario.`,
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
        ? await propietariosService.actualizar(editando.id_propietario, datos)
        : await propietariosService.crear(datos);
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
      text: `¿Seguro que deseas eliminar a ${nombre}? Esta acción no se puede deshacer.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar',
    });

    if (resultado.isConfirmed) {
      try {
        await propietariosService.eliminar(id);
        Swal.fire('Eliminado', 'El propietario fue eliminado correctamente.', 'success');
        listado.recargar();
      } catch (error) {
        Swal.fire('Error', obtenerMensajeError(error), 'error');
      }
    }
  };

  const columnas = puedeEditar ? 5 : 4;

  return (
    <div>
      <EncabezadoPagina
        titulo="Propietarios"
        descripcion="Dueños de las propiedades de las comunidades"
        textoBoton="Nuevo propietario"
        onNuevo={abrirNuevo}
        mostrarBoton={puedeEditar}
      />

      <div className="rounded-lg bg-white shadow-sm ring-1 ring-slate-200">
        <div className="border-b border-slate-200 p-4">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              value={listado.busqueda}
              onChange={(e) => listado.cambiarBusqueda(e.target.value)}
              placeholder="Buscar por nombre, apellidos o teléfono"
              className="input pl-9"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="px-4 py-3 font-medium">Nombre</th>
                <th className="px-4 py-3 font-medium">Teléfono</th>
                <th className="px-4 py-3 font-medium">Dirección</th>
                <th className="px-4 py-3 font-medium">Propiedades</th>
                {puedeEditar && <th className="px-4 py-3 text-right font-medium">Acciones</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {listado.cargando && listado.registros.length === 0 && <FilaMensaje columnas={columnas} texto="Cargando..." />}
              {!listado.cargando && listado.registros.length === 0 && (
                <FilaMensaje columnas={columnas} texto="No se encontraron propietarios" />
              )}
              {listado.registros.map((propietario) => (
                <tr key={propietario.id_propietario} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-slate-800">
                    {propietario.apellidos}, {propietario.nombre}
                  </td>
                  <td className="px-4 py-3">{propietario.telefono}</td>
                  <td className="px-4 py-3">{propietario.direccion}</td>
                  <td className="px-4 py-3">{propietario.num_propiedades}</td>
                  {puedeEditar && (
                    <td className="px-4 py-3">
                      <AccionesFila
                        puedeEditar={puedeEditar}
                        puedeEliminar={puedeEliminar}
                        onEditar={() => abrirEditar(propietario.id_propietario)}
                        onEliminar={() =>
                          confirmarEliminar(propietario.id_propietario, `${propietario.nombre} ${propietario.apellidos}`)
                        }
                      />
                    </td>
                  )}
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

      <Modal titulo={editando ? 'Editar propietario' : 'Nuevo propietario'} abierto={modalAbierto} onCerrar={cerrarModal}>
        <PropietarioForm
          key={editando ? editando.id_propietario : 'nuevo'}
          inicial={editando}
          guardando={guardando}
          onGuardar={guardar}
          onCancelar={cerrarModal}
        />
      </Modal>
    </div>
  );
}

export default Propietarios;
