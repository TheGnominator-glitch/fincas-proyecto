// Peticiones CRUD de propiedades
import api from './api';

// params: { pagina, limite, busqueda, ...filtros }
export async function listar(params) {
  const respuesta = await api.get('/propiedades', { params });
  return respuesta.data.data;
}

export async function obtener(id) {
  const respuesta = await api.get(`/propiedades/${id}`);
  return respuesta.data.data;
}

export async function crear(datos) {
  const respuesta = await api.post('/propiedades', datos);
  return respuesta.data;
}

export async function actualizar(id, datos) {
  const respuesta = await api.put(`/propiedades/${id}`, datos);
  return respuesta.data;
}

export async function eliminar(id) {
  const respuesta = await api.delete(`/propiedades/${id}`);
  return respuesta.data;
}
