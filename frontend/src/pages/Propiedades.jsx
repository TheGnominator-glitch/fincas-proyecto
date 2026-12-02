// Módulo CRUD de propiedades (viviendas, locales y oficinas)
import { useState } from 'react';
import Swal from 'sweetalert2';
import { Search } from 'lucide-react';
import useAuth from '../hooks/useAuth';
import useListado from '../hooks/useListado';
import useCatalogos from '../hooks/useCatalogos';
import * as propiedadesService from '../services/propiedadesService';
import { obtenerMensajeError } from '../services/api';
import { formatearUbicacion } from '../utils/formato';
import EncabezadoPagina from '../components/EncabezadoPagina';
import FilaMensaje from '../components/FilaMensaje';
import AccionesFila from '../components/AccionesFila';
import Paginacion from '../components/Paginacion';
import Modal from '../components/Modal';
import PropiedadForm from '../components/PropiedadForm';

const TIPOS = {
  vivienda: { texto: 'Vivienda', clase: 'bg-blue-100 text-blue-700' },
  local: { texto: 'Local', clase: 'bg-violet-100 text-violet-700' },
  oficina: { texto: 'Oficina', clase: 'bg-teal-100 text-teal-700' },
};

const CARGOS = { ninguno: '', presidente: 'Presidente', vocal: 'Vocal' };

function Propiedades() {
  const { usuario } = useAuth();
  const puedeEditar = usuario.rol === 'admin' || usuario.rol === 'moderador';
  const puedeEliminar = usuario.rol === 'admin';

  const catalogos = useCatalogos();
  const listado = useListado(propiedadesService.listar, { idComunidad: '', tipo: '' });

  const [modalAbierto, setModalAbierto] = useState(false);
  const [editando, setEditando] = useState(null);
  const [guardando, setGuardando] = useState(false);

  function abrirNuevo() {
    setEditando(null);
    setModalAbierto(true);
  }

  async function abrirEditar(id) {
    try {
      const propiedad = await propiedadesService.obtener(id);
      setEditando(propiedad);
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
    const ubicacion = formatearUbicacion(datos);
    const confirmacion = await Swal.fire({
      title: editando ? '¿Guardar cambios?' : '¿Guardar registro?',
      text: editando ? `Se actualizarán los datos de la propiedad ${ubicacion}.` : `Se creará la propiedad ${ubicacion}.`,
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
        ? await propiedadesService.actualizar(editando.id_propiedad, datos)
        : await propiedadesService.crear(datos);
      Swal.fire('Guardado', respuesta.message, 'success');
      cerrarModal();
      listado.recargar();
    } catch (error) {
      Swal.fire('Error', obtenerMensajeError(error), 'error');
    } finally {
      setGuardando(false);
    }
  }

  const confirmarEliminar = async (id, descripcion) => {
    const resultado = await Swal.fire({
      title: '¿Estás seguro?',
      text: `¿Seguro que deseas eliminar la propiedad ${descripcion}? Esta acción no se puede deshacer.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar',
    });

    if (resultado.isConfirmed) {
      try {
        await propiedadesService.eliminar(id);
        Swal.fire('Eliminado', 'La propiedad fue eliminada correctamente.', 'success');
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
        titulo="Propiedades"
        descripcion="Viviendas, locales y oficinas de cada comunidad"
        textoBoton="Nueva propiedad"
        onNuevo={abrirNuevo}
        mostrarBoton={puedeEditar}
      />

      <div className="rounded-lg bg-white shadow-sm ring-1 ring-slate-200">
        <div className="flex flex-col gap-3 border-b border-slate-200 p-4 md:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              value={listado.busqueda}
              onChange={(e) => listado.cambiarBusqueda(e.target.value)}
              placeholder="Buscar por propietario"
              className="input pl-9"
            />
          </div>
          <select
            value={listado.filtros.idComunidad}
            onChange={(e) => listado.cambiarFiltro('idComunidad', e.target.value)}
            className="input md:w-64"
          >
            <option value="">Todas las comunidades</option>
            {catalogos.comunidades.map((comunidad) => (
              <option key={comunidad.id} value={comunidad.id}>{comunidad.nombre}</option>
            ))}
          </select>
          <select
            value={listado.filtros.tipo}
            onChange={(e) => listado.cambiarFiltro('tipo', e.target.value)}
            className="input md:w-44"
          >
            <option value="">Todos los tipos</option>
            <option value="vivienda">Vivienda</option>
            <option value="local">Local</option>
            <option value="oficina">Oficina</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="px-4 py-3 font-medium">Comunidad</th>
                <th className="px-4 py-3 font-medium">Ubicación</th>
                <th className="px-4 py-3 font-medium">Propietario</th>
                <th className="px-4 py-3 font-medium">Tipo</th>
                <th className="px-4 py-3 font-medium">Cargo</th>
                <th className="px-4 py-3 font-medium">% part.</th>
                {puedeEditar && <th className="px-4 py-3 text-right font-medium">Acciones</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {listado.cargando && listado.registros.length === 0 && <FilaMensaje columnas={columnas} texto="Cargando..." />}
              {!listado.cargando && listado.registros.length === 0 && (
                <FilaMensaje columnas={columnas} texto="No se encontraron propiedades" />
              )}
              {listado.registros.map((propiedad) => (
                <tr key={propiedad.id_propiedad} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-slate-800">{propiedad.comunidad}</td>
                  <td className="px-4 py-3 whitespace-nowrap">{formatearUbicacion(propiedad)}</td>
                  <td className="px-4 py-3">{propiedad.propietario}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${TIPOS[propiedad.tipo].clase}`}>
                      {TIPOS[propiedad.tipo].texto}
                    </span>
                  </td>
                  <td className="px-4 py-3">{CARGOS[propiedad.cargo]}</td>
                  <td className="px-4 py-3">{propiedad.porcentaje_participacion}%</td>
                  {puedeEditar && (
                    <td className="px-4 py-3">
                      <AccionesFila
                        puedeEditar={puedeEditar}
                        puedeEliminar={puedeEliminar}
                        onEditar={() => abrirEditar(propiedad.id_propiedad)}
                        onEliminar={() =>
                          confirmarEliminar(propiedad.id_propiedad, `${formatearUbicacion(propiedad)} de ${propiedad.comunidad}`)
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

      <Modal titulo={editando ? 'Editar propiedad' : 'Nueva propiedad'} abierto={modalAbierto} onCerrar={cerrarModal}>
        <PropiedadForm
          key={editando ? editando.id_propiedad : 'nueva'}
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

export default Propiedades;
