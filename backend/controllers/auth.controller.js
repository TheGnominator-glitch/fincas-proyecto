// Controlador de autenticación: registro, login y perfil
const authService = require('../services/auth.service');

// Valida los datos del registro y devuelve el primer error encontrado
function validarRegistro({ usuario, password, imagen }) {
  if (typeof usuario !== 'string' || usuario.trim().length < 3 || usuario.trim().length > 50) {
    return 'El usuario debe tener entre 3 y 50 caracteres';
  }
  if (typeof password !== 'string' || password.length < 6) {
    return 'La contraseña debe tener al menos 6 caracteres';
  }
  if (imagen && (typeof imagen !== 'string' || !/^https?:\/\//.test(imagen))) {
    return 'La imagen debe ser una URL que empiece por http:// o https://';
  }
  return null;
}

async function registrar(req, res) {
  try {
    const error = validarRegistro(req.body);
    if (error) {
      return res.status(400).json({ success: false, data: null, message: error });
    }

    const nuevo = await authService.registrar({
      usuario: req.body.usuario.trim(),
      password: req.body.password,
      imagen: req.body.imagen ? req.body.imagen.trim() : null,
    });
    res.status(201).json({ success: true, data: nuevo, message: 'Usuario registrado correctamente' });
  } catch (error) {
    if (error.estado) {
      return res.status(error.estado).json({ success: false, data: null, message: error.message });
    }
    console.error(error);
    res.status(500).json({ success: false, data: null, message: 'Error al registrar el usuario' });
  }
}

async function login(req, res) {
  try {
    const { usuario, password } = req.body;
    if (typeof usuario !== 'string' || typeof password !== 'string' || !usuario.trim() || !password) {
      return res.status(400).json({ success: false, data: null, message: 'Usuario y contraseña son obligatorios' });
    }

    const resultado = await authService.login({ usuario: usuario.trim(), password });
    res.status(200).json({ success: true, data: resultado, message: 'Inicio de sesión correcto' });
  } catch (error) {
    if (error.estado) {
      return res.status(error.estado).json({ success: false, data: null, message: error.message });
    }
    console.error(error);
    res.status(500).json({ success: false, data: null, message: 'Error al iniciar sesión' });
  }
}

// Devuelve los datos del usuario dueño del token
async function perfil(req, res) {
  try {
    const usuario = await authService.perfil(req.usuario.id);
    if (!usuario) {
      return res.status(404).json({ success: false, data: null, message: 'Usuario no encontrado' });
    }
    res.status(200).json({ success: true, data: usuario, message: 'Perfil obtenido correctamente' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, data: null, message: 'Error al obtener el perfil' });
  }
}

module.exports = { registrar, login, perfil };
