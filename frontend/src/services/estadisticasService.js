// Datos para las tarjetas del dashboard
import api from './api';

export async function obtenerEstadisticas() {
  const respuesta = await api.get('/estadisticas');
  return respuesta.data.data;
}
