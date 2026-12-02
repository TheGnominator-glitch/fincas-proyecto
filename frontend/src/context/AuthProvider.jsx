// Guarda la sesión (token y datos del usuario) y la comparte con toda la aplicación
import { useState } from 'react';
import AuthContext from './AuthContext';
import * as authService from '../services/authService';

// Lee el usuario guardado. Si el texto está dañado, se ignora.
function leerUsuarioGuardado() {
  try {
    return JSON.parse(localStorage.getItem('usuario'));
  } catch {
    return null;
  }
}

function AuthProvider({ children }) {
  // Al abrir la página se recupera la sesión que quedó guardada
  const [token, setToken] = useState(() => localStorage.getItem('token'));
  const [usuario, setUsuario] = useState(leerUsuarioGuardado);

  async function login(nombreUsuario, password) {
    const datos = await authService.login(nombreUsuario, password);
    localStorage.setItem('token', datos.token);
    localStorage.setItem('usuario', JSON.stringify(datos.usuario));
    setToken(datos.token);
    setUsuario(datos.usuario);
  }

  // Cerrar sesión es borrar el token del navegador
  function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    setToken(null);
    setUsuario(null);
  }

  // Actualiza los datos mostrados (por ejemplo, si el admin cambia su propia foto)
  function actualizarSesion(cambios) {
    const nuevo = { ...usuario, ...cambios };
    localStorage.setItem('usuario', JSON.stringify(nuevo));
    setUsuario(nuevo);
  }

  const valor = { token, usuario, login, logout, actualizarSesion };

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}

export default AuthProvider;
