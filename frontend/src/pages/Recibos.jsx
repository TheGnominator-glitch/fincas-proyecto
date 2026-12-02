// Módulo CRUD de recibos de cuota. Con los filtros de estado y trimestre se ve la relación de impagados.
import { useState } from 'react';
import Swal from 'sweetalert2';
import { Search } from 'lucide-react';
import useAuth from '../hooks/useAuth';
import useListado from '../hooks/useListado';
import useCatalogos from '../hooks/useCatalogos';
import * as recibosService from '../services/recibosService';
import { obtenerMensajeError } from '../services/api';
import { formatearFecha, formatearMoneda, formatearUbicacion } from '../utils/formato';
import EncabezadoPagina from '../components/EncabezadoPagina';
import FilaMensaje from '../components/FilaMensaje';
import AccionesFila from '../components/AccionesFila';
import EstadoRecibo from '../components/EstadoRecibo';
import Paginacion from '../components/Paginacion';
import Modal from '../components/Modal';
import ReciboForm from '../components/ReciboForm';

// El año actual y los dos anteriores para el filtro
const anioActual = new Date().getFullYear();
const ANIOS = [anioActual, anioActual - 1, anioActual - 2];

function Recibos() {
  const { usuario } = useAuth();
  const puedeEditar = usuario.rol === 'admin' || usuario.rol === 'moderador';
  const puedeEliminar = usuario.rol === 'admin';

  const catalogos = useCatalogos();
  const listado = useListado(recibosService.listar, { idComunidad: '', estado: '', anio: '', trimestre: '' });

  const [modalAbierto, setModalAbierto] = useState(false);
  const [editando, setEditando] = useState(null);
  const [guardando, setGuardando] = useState(false);

  function abrirNuevo() {
    setEditando(null);
    setModalAbierto(true);
  }

  async function abrirEditar(id) {
    try {
      const recibo = await recibosService.obtener(id);
      setEditando(recibo);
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
      text: editando ? `Se actualizará el recibo ${datos.numero_recibo}.` : `Se creará el recibo ${datos.numero_recibo}.`,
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
        ? await recibosService.actualizar(editando.id_recibo, datos)
        : await recibosService.crear(datos);
      Swal.fire('Guardado', respuesta.message, 'success');
      cerrarModal();
      listado.recargar();
    } catch (error) {
      Swal.fire('Error', obtenerMensajeError(error), 'error');
    } finally {
      setGuardando(false);
    }
  }

  const confirmarEliminar = async (id, numero) => {
    const resultado = await Swal.fire({
      title: '¿Estás seguro?',
      text: `¿Seguro que deseas eliminar el recibo ${numero}? Esta acción no se puede deshacer.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar',
    });

    if (resultado.isConfirmed) {
      try {
        await recibosService.eliminar(id);
        Swal.fire('Eliminado', 'El recibo fue eliminado correctamente.', 'success');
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
        titulo="Recibos de cuota"
        descripcion="Cuotas mensuales de los propietarios. Filtra por pendientes y trimestre para ver los impagados."
        textoBoton="Nuevo recibo"
        onNuevo={abrirNuevo}
        mostrarBoton={puedeEditar}
      />

      <div className="rounded-lg bg-white shadow-sm ring-1 ring-slate-200">
        <div className="grid gap-3 border-b border-slate-200 p-4 sm:grid-cols-2 lg:grid-cols-5">
          <div className="relative lg:col-span-1">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              value={listado.busqueda}
              onChange={(e) => listado.cambiarBusqueda(e.target.value)}
              placeholder="Número de recibo"
              className="input pl-9"
            />
          </div>
          <select
            value={listado.filtros.idComunidad}
            onChange={(e) => listado.cambiarFiltro('idComunidad', e.target.value)}
            className="input"
          >
            <option value="">Todas las comunidades</option>
            {catalogos.comunidades.map((comunidad) => (
              <option key={comunidad.id} value={comunidad.id}>{comunidad.nombre}</option>
            ))}
          </select>
          <select value={listado.filtros.estado} onChange={(e) => listado.cambiarFiltro('estado', e.target.value)} className="input">
            <option value="">Todos los estados</option>
            <option value="cobrado">Cobrados</option>
            <option value="pendiente">Pendientes</option>
          </select>
          <select value={listado.filtros.anio} onChange={(e) => listado.cambiarFiltro('anio', e.target.value)} className="input">
            <option value="">Todos los años</option>
            {ANIOS.map((anio) => (
              <option key={anio} value={anio}>{anio}</option>
            ))}
          </select>
          <select value={listado.filtros.trimestre} onChange={(e) => listado.cambiarFiltro('trimestre', e.target.value)} className="input">
            <option value="">Todos los trimestres</option>
            <option value="1">1er trimestre (ene a mar)</option>
            <option value="2">2do trimestre (abr a jun)</option>
            <option value="3">3er trimestre (jul a sep)</option>
            <option value="4">4to trimestre (oct a dic)</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="px-4 py-3 font-medium">Número</th>
                <th className="px-4 py-3 font-medium">Fecha</th>
                <th className="px-4 py-3 font-medium">Comunidad</th>
                <th className="px-4 py-3 font-medium">Propiedad</th>
                <th className="px-4 py-3 font-medium">Importe</th>
                <th className="px-4 py-3 font-medium">Estado</th>
                {puedeEditar && <th className="px-4 py-3 text-right font-medium">Acciones</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {listado.cargando && listado.registros.length === 0 && <FilaMensaje columnas={columnas} texto="Cargando..." />}
              {!listado.cargando && listado.registros.length === 0 && (
                <FilaMensaje columnas={columnas} texto="No se encontraron recibos" />
              )}
              {listado.registros.map((recibo) => (
                <tr key={recibo.id_recibo} className="hover:bg-slate-50">
                  <td className="px-4 py-3 whitespace-nowrap font-medium text-slate-800">{recibo.numero_recibo}</td>
                  <td className="whitespace-nowrap px-4 py-3">{formatearFecha(recibo.fecha)}</td>
                  <td className="px-4 py-3">{recibo.comunidad}</td>
                  <td className="px-4 py-3">
                    <p className="whitespace-nowrap">{formatearUbicacion(recibo)}</p>
                    <p className="text-xs text-slate-500">{recibo.propietario}</p>
                  </td>
                  <td className="px-4 py-3">{formatearMoneda(recibo.importe)}</td>
                  <td className="px-4 py-3">
                    <EstadoRecibo cobrado={recibo.cobrado} />
                  </td>
                  {puedeEditar && (
                    <td className="px-4 py-3">
                      <AccionesFila
                        puedeEditar={puedeEditar}
                        puedeEliminar={puedeEliminar}
                        onEditar={() => abrirEditar(recibo.id_recibo)}
                        onEliminar={() => confirmarEliminar(recibo.id_recibo, recibo.numero_recibo)}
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

      <Modal titulo={editando ? 'Editar recibo' : 'Nuevo recibo'} abierto={modalAbierto} onCerrar={cerrarModal}>
        <ReciboForm
          key={editando ? editando.id_recibo : 'nuevo'}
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

export default Recibos;
