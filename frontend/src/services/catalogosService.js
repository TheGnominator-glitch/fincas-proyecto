// Listas para los selects (abogados, bancos, comunidades, propietarios, propiedades)
import api from './api';

export async function obtenerCatalogos() {
  const respuesta = await api.get('/catalogos');
  return respuesta.data.data;
}
