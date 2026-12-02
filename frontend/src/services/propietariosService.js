// Peticiones CRUD de propietarios
import api from './api';

// params: { pagina, limite, busqueda, ...filtros }
export async function listar(params) {
  const respuesta = await api.get('/propietarios', { params });
  return respuesta.data.data;
}

export async function obtener(id) {
  const respuesta = await api.get(`/propietarios/${id}`);
  return respuesta.data.data;
}

export async function crear(datos) {
  const respuesta = await api.post('/propietarios', datos);
  return respuesta.data;
}

export async function actualizar(id, datos) {
  const respuesta = await api.put(`/propietarios/${id}`, datos);
  return respuesta.data;
}

export async function eliminar(id) {
  const respuesta = await api.delete(`/propietarios/${id}`);
  return respuesta.data;
}
