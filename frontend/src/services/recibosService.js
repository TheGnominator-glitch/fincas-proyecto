// Peticiones CRUD de recibos de cuota
import api from './api';

// params: { pagina, limite, busqueda, ...filtros }
export async function listar(params) {
  const respuesta = await api.get('/recibos', { params });
  return respuesta.data.data;
}

export async function obtener(id) {
  const respuesta = await api.get(`/recibos/${id}`);
  return respuesta.data.data;
}

export async function crear(datos) {
  const respuesta = await api.post('/recibos', datos);
  return respuesta.data;
}

export async function actualizar(id, datos) {
  const respuesta = await api.put(`/recibos/${id}`, datos);
  return respuesta.data;
}

export async function eliminar(id) {
  const respuesta = await api.delete(`/recibos/${id}`);
  return respuesta.data;
}
