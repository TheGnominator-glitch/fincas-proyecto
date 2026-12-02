// Lógica que comparten todas las tablas: página, búsqueda, filtros y carga de datos
import { useEffect, useState } from 'react';
import Swal from 'sweetalert2';
import { obtenerMensajeError } from '../services/api';

const LIMITE = 10;

// funcionListar es la función listar de un servicio, por ejemplo comunidadesService.listar
export default function useListado(funcionListar, filtrosIniciales = {}) {
  const [registros, setRegistros] = useState([]);
  const [total, setTotal] = useState(0);
  const [totalPaginas, setTotalPaginas] = useState(1);
  const [pagina, setPagina] = useState(1);
  const [busqueda, setBusqueda] = useState('');
  const [filtros, setFiltros] = useState(filtrosIniciales);
  const [cargando, setCargando] = useState(true);
  // Cambiar este número obliga a pedir los datos de nuevo (después de guardar o eliminar)
  const [recarga, setRecarga] = useState(0);

  useEffect(() => {
    let cancelado = false;

    // Espera 300 ms para no hacer una petición por cada letra escrita en la búsqueda
    const temporizador = setTimeout(async () => {
      setCargando(true);
      try {
        const datos = await funcionListar({ pagina, limite: LIMITE, busqueda, ...filtros });
        if (cancelado) return;

        // Si se borró el último registro de una página, volvemos a la anterior
        if (datos.registros.length === 0 && pagina > 1) {
          setPagina(pagina - 1);
          return;
        }
        setRegistros(datos.registros);
        setTotal(datos.total);
        setTotalPaginas(datos.totalPaginas || 1);
      } catch (error) {
        if (!cancelado) {
          Swal.fire('Error', obtenerMensajeError(error), 'error');
        }
      } finally {
        if (!cancelado) setCargando(false);
      }
    }, 300);

    // Si algo cambia antes de que termine, se cancela la petición anterior
    return () => {
      cancelado = true;
      clearTimeout(temporizador);
    };
  }, [funcionListar, pagina, busqueda, filtros, recarga]);

  // Al buscar o filtrar se vuelve a la primera página
  function cambiarBusqueda(texto) {
    setBusqueda(texto);
    setPagina(1);
  }

  function cambiarFiltro(nombre, valor) {
    setFiltros((anteriores) => ({ ...anteriores, [nombre]: valor }));
    setPagina(1);
  }

  function recargar() {
    setRecarga((n) => n + 1);
  }

  return {
    registros, total, pagina, totalPaginas, limite: LIMITE, cargando,
    busqueda, filtros, setPagina, cambiarBusqueda, cambiarFiltro, recargar,
  };
}
