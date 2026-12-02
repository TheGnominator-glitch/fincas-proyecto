// Instancia de Axios que usan todos los servicios
import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3001/api',
});

// Antes de cada petición se agrega el token guardado en localStorage
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Si el backend responde 401 con una sesión abierta, el token expiró o no es válido:
// se borra la sesión y se vuelve al login
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && localStorage.getItem('token')) {
      localStorage.removeItem('token');
      localStorage.removeItem('usuario');
      window.location.href = '/login?sesion=expirada';
    }
    return Promise.reject(error);
  }
);

// Devuelve el mensaje de error que mandó el backend, o uno general si no hubo respuesta
export function obtenerMensajeError(error) {
  if (error.response?.data?.message) {
    return error.response.data.message;
  }
  return 'No se pudo conectar con el servidor';
}

export default api;
