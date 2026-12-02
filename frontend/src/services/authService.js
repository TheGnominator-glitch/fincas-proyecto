// Peticiones de autenticación
import api from './api';

export async function login(usuario, password) {
  const respuesta = await api.post('/auth/login', { usuario, password });
  return respuesta.data.data;
}

export async function registrar(datos) {
  const respuesta = await api.post('/auth/register', datos);
  return respuesta.data.data;
}

export async function obtenerPerfil() {
  const respuesta = await api.get('/auth/perfil');
  return respuesta.data.data;
}
