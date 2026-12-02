// Módulo CRUD de comunidades (entidad principal del dominio)
import { useState } from 'react';
import Swal from 'sweetalert2';
import { Search } from 'lucide-react';
import useAuth from '../hooks/useAuth';
import useListado from '../hooks/useListado';
import useCatalogos from '../hooks/useCatalogos';
import * as comunidadesService from '../services/comunidadesService';
import { obtenerMensajeError } from '../services/api';
import { formatearMoneda } from '../utils/formato';
import EncabezadoPagina from '../components/EncabezadoPagina';
import FilaMensaje from '../components/FilaMensaje';
import AccionesFila from '../components/AccionesFila';
import Paginacion from '../components/Paginacion';
import Modal from '../components/Modal';
import ComunidadForm from '../components/ComunidadForm';

function Comunidades() {
  const { usuario } = useAuth();
  const puedeEditar = usuario.rol === 'admin' || usuario.rol === 'moderador';
  const puedeEliminar = usuario.rol === 'admin';

  const catalogos = useCatalogos();
  const listado = useListado(comunidadesService.listar, { idAbogado: '' });

  const [modalAbierto, setModalAbierto] = useState(false);
  // null = creando; con datos = editando
  const [editando, setEditando] = useState(null);
  const [guardando, setGuardando] = useState(false);

  function abrirNuevo() {
    setEditando(null);
    setModalAbierto(true);
  }

  // Trae los datos actuales para precargar el formulario
  async function abrirEditar(id) {
    try {
      const comunidad = await comunidadesService.obtener(id);
      setEditando(comunidad);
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
      text: editando
        ? `Se actualizarán los datos de ${datos.nombre}.`
        : `Se creará la comunidad ${datos.nombre} con su cuenta bancaria.`,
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
        ? await comunidadesService.actualizar(editando.id_comunidad, datos)
        : await comunidadesService.crear(datos);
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
      text: `¿Seguro que deseas eliminar la comunidad ${nombre}? Esta acción no se puede deshacer.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar',
    });

    if (resultado.isConfirmed) {
      try {
        await comunidadesService.eliminar(id);
        Swal.fire('Eliminado', 'La comunidad fue eliminada correctamente.', 'success');
        listado.recargar();
      } catch (error) {
        Swal.fire('Error', obtenerMensajeError(error), 'error');
      }
    }
  };

  const columnas = puedeEditar ? 7 : 6;

  return (
    <div>
      <EncabezadoPagina
        titulo="Comunidades"
        descripcion="Comunidades de vecinos administradas por la firma"
        textoBoton="Nueva comunidad"
        onNuevo={abrirNuevo}
        mostrarBoton={puedeEditar}
      />

      <div className="rounded-lg bg-white shadow-sm ring-1 ring-slate-200">
        <div className="flex flex-col gap-3 border-b border-slate-200 p-4 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              value={listado.busqueda}
              onChange={(e) => listado.cambiarBusqueda(e.target.value)}
              placeholder="Buscar por nombre o población"
              className="input pl-9"
            />
          </div>
          <select
            value={listado.filtros.idAbogado}
            onChange={(e) => listado.cambiarFiltro('idAbogado', e.target.value)}
            className="input sm:w-64"
          >
            <option value="">Todos los abogados</option>
            {catalogos.abogados.map((abogado) => (
              <option key={abogado.id} value={abogado.id}>{abogado.nombre}</option>
            ))}
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="px-4 py-3 font-medium">Nombre</th>
                <th className="px-4 py-3 font-medium">Población</th>
                <th className="px-4 py-3 font-medium">Abogado</th>
                <th className="px-4 py-3 font-medium">Honorarios anuales</th>
                <th className="px-4 py-3 font-medium">Banco</th>
                <th className="px-4 py-3 font-medium">Saldo</th>
                {puedeEditar && <th className="px-4 py-3 text-right font-medium">Acciones</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {listado.cargando && listado.registros.length === 0 && <FilaMensaje columnas={columnas} texto="Cargando..." />}
              {!listado.cargando && listado.registros.length === 0 && (
                <FilaMensaje columnas={columnas} texto="No se encontraron comunidades" />
              )}
              {listado.registros.map((comunidad) => (
                <tr key={comunidad.id_comunidad} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-slate-800">{comunidad.nombre}</td>
                  <td className="px-4 py-3">{comunidad.poblacion}</td>
                  <td className="px-4 py-3">{comunidad.abogado}</td>
                  <td className="px-4 py-3">{formatearMoneda(comunidad.honorarios_anuales)}</td>
                  <td className="px-4 py-3">{comunidad.banco}</td>
                  <td className="px-4 py-3">{formatearMoneda(comunidad.saldo)}</td>
                  {puedeEditar && (
                    <td className="px-4 py-3">
                      <AccionesFila
                        puedeEditar={puedeEditar}
                        puedeEliminar={puedeEliminar}
                        onEditar={() => abrirEditar(comunidad.id_comunidad)}
                        onEliminar={() => confirmarEliminar(comunidad.id_comunidad, comunidad.nombre)}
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

      <Modal titulo={editando ? 'Editar comunidad' : 'Nueva comunidad'} abierto={modalAbierto} onCerrar={cerrarModal}>
        <ComunidadForm
          key={editando ? editando.id_comunidad : 'nueva'}
          inicial={editando}
          catalogos={catalogos}
          guardando={guardando}
          onGuardar={guardar}
          onCancelar={cerrarModal}
        />
      </Modal>
    </div>
  );
}

export default Comunidades;
