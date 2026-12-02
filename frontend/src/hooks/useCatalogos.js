// Carga una vez las listas para los selects de filtros y formularios
import { useEffect, useState } from 'react';
import { obtenerCatalogos } from '../services/catalogosService';

const VACIOS = { abogados: [], bancos: [], comunidades: [], propietarios: [], propiedades: [] };

export default function useCatalogos() {
  const [catalogos, setCatalogos] = useState(VACIOS);

  useEffect(() => {
    let cancelado = false;

    async function cargar() {
      try {
        const datos = await obtenerCatalogos();
        if (!cancelado) setCatalogos(datos);
      } catch {
        // Si falla, los selects quedan vacíos; la tabla de la página ya muestra el error
      }
    }

    cargar();
    return () => {
      cancelado = true;
    };
  }, []);

  return catalogos;
}
