// Peticiones CRUD de usuarios (solo admin)
import api from './api';

// params: { pagina, limite, busqueda, ...filtros }
export async function listar(params) {
  const respuesta = await api.get('/usuarios', { params });
  return respuesta.data.data;
}

export async function obtener(id) {
  const respuesta = await api.get(`/usuarios/${id}`);
  return respuesta.data.data;
}

export async function crear(datos) {
  const respuesta = await api.post('/usuarios', datos);
  return respuesta.data;
}

export async function actualizar(id, datos) {
  const respuesta = await api.put(`/usuarios/${id}`, datos);
  return respuesta.data;
}

export async function eliminar(id) {
  const respuesta = await api.delete(`/usuarios/${id}`);
  return respuesta.data;
}
