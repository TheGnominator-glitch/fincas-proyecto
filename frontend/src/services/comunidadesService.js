// Peticiones CRUD de comunidades
import api from './api';

// params: { pagina, limite, busqueda, ...filtros }
export async function listar(params) {
  const respuesta = await api.get('/comunidades', { params });
  return respuesta.data.data;
}

export async function obtener(id) {
  const respuesta = await api.get(`/comunidades/${id}`);
  return respuesta.data.data;
}

export async function crear(datos) {
  const respuesta = await api.post('/comunidades', datos);
  return respuesta.data;
}

export async function actualizar(id, datos) {
  const respuesta = await api.put(`/comunidades/${id}`, datos);
  return respuesta.data;
}

export async function eliminar(id) {
  const respuesta = await api.delete(`/comunidades/${id}`);
  return respuesta.data;
}
