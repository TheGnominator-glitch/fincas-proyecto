// Controlador de la gestión de usuarios (solo admin)
const usuariosService = require('../services/usuarios.service');

const ROLES = ['admin', 'moderador', 'usuario'];

// esNuevo indica si es creación (la contraseña es obligatoria) o edición (es opcional)
function validarUsuario(datos, esNuevo) {
  if (typeof datos.usuario !== 'string' || datos.usuario.trim().length < 3 || datos.usuario.trim().length > 50) {
    return 'El usuario debe tener entre 3 y 50 caracteres';
  }
  if (esNuevo || datos.password) {
    if (typeof datos.password !== 'string' || datos.password.length < 6) {
      return 'La contraseña debe tener al menos 6 caracteres';
    }
  }
  if (datos.imagen && (typeof datos.imagen !== 'string' || !/^https?:\/\//.test(datos.imagen) || datos.imagen.length > 255)) {
    return 'La imagen debe ser una URL que empiece por http:// o https:// (máximo 255 caracteres)';
  }
  if (!ROLES.includes(datos.rol)) return 'El rol debe ser admin, moderador o usuario';
  return null;
}

function limpiarDatos(datos) {
  return {
    usuario: datos.usuario.trim(),
    password: datos.password || null,
    imagen: datos.imagen ? datos.imagen.trim() : null,
    rol: datos.rol,
  };
}

function responderError(res, error, mensaje500) {
  if (error.estado) {
    return res.status(error.estado).json({ success: false, data: null, message: error.message });
  }
  // 1062: el nombre de usuario ya existe (columna UNIQUE)
  if (error.errno === 1062) {
    return res.status(409).json({ success: false, data: null, message: 'Ese nombre de usuario ya está registrado' });
  }
  console.error(error);
  res.status(500).json({ success: false, data: null, message: mensaje500 });
}

async function listar(req, res) {
  try {
    const pagina = Math.max(parseInt(req.query.pagina) || 1, 1);
    const limite = Math.min(Math.max(parseInt(req.query.limite) || 10, 1), 50);
    const filtros = {
      busqueda: req.query.busqueda ? req.query.busqueda.trim() : '',
      rol: ROLES.includes(req.query.rol) ? req.query.rol : '',
    };

    const resultado = await usuariosService.listar(filtros, pagina, limite);
    res.status(200).json({ success: true, data: resultado, message: 'Usuarios obtenidos correctamente' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, data: null, message: 'Error al obtener los usuarios' });
  }
}

async function obtener(req, res) {
  try {
    const usuario = await usuariosService.obtener(req.params.id);
    if (!usuario) {
      return res.status(404).json({ success: false, data: null, message: 'Usuario no encontrado' });
    }
    res.status(200).json({ success: true, data: usuario, message: 'Usuario obtenido correctamente' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, data: null, message: 'Error al obtener el usuario' });
  }
}

async function crear(req, res) {
  try {
    const error = validarUsuario(req.body, true);
    if (error) {
      return res.status(400).json({ success: false, data: null, message: error });
    }

    const id = await usuariosService.crear(limpiarDatos(req.body));
    res.status(201).json({ success: true, data: { id }, message: 'Usuario creado correctamente' });
  } catch (error) {
    responderError(res, error, 'Error al crear el usuario');
  }
}

async function actualizar(req, res) {
  try {
    const error = validarUsuario(req.body, false);
    if (error) {
      return res.status(400).json({ success: false, data: null, message: error });
    }

    const actualizado = await usuariosService.actualizar(req.params.id, limpiarDatos(req.body), req.usuario.id);
    if (!actualizado) {
      return res.status(404).json({ success: false, data: null, message: 'Usuario no encontrado' });
    }
    res.status(200).json({ success: true, data: null, message: 'Usuario actualizado correctamente' });
  } catch (error) {
    responderError(res, error, 'Error al actualizar el usuario');
  }
}

async function eliminar(req, res) {
  try {
    const eliminado = await usuariosService.eliminar(req.params.id, req.usuario.id);
    if (!eliminado) {
      return res.status(404).json({ success: false, data: null, message: 'Usuario no encontrado' });
    }
    res.status(200).json({ success: true, data: null, message: 'Usuario eliminado correctamente' });
  } catch (error) {
    responderError(res, error, 'Error al eliminar el usuario');
  }
}

module.exports = { listar, obtener, crear, actualizar, eliminar };
