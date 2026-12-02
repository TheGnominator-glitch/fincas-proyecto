// Lógica de registro, login y perfil
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const usuariosModel = require('../models/usuarios.model');

// Número de rondas de bcrypt (el documento pide mínimo 10)
const ROUNDS = 10;

// Crea un error con un código HTTP para que el controlador sepa qué responder
function errorConEstado(mensaje, estado) {
  const error = new Error(mensaje);
  error.estado = estado;
  return error;
}

// Registro público: siempre crea el usuario con rol 'usuario'
async function registrar({ usuario, password, imagen }) {
  const existente = await usuariosModel.buscarPorUsuario(usuario);
  if (existente) {
    throw errorConEstado('Ese nombre de usuario ya está registrado', 409);
  }

  const hash = await bcrypt.hash(password, ROUNDS);
  const id = await usuariosModel.crear({ usuario, password: hash, imagen: imagen || null, rol: 'usuario' });
  return { id, usuario, rol: 'usuario' };
}

async function login({ usuario, password }) {
  const encontrado = await usuariosModel.buscarPorUsuario(usuario);

  // Mismo mensaje si el usuario no existe o la contraseña está mal,
  // así no se revela qué nombres de usuario existen
  if (!encontrado) {
    throw errorConEstado('Usuario o contraseña incorrectos', 401);
  }

  const esValido = await bcrypt.compare(password, encontrado.password);
  if (!esValido) {
    throw errorConEstado('Usuario o contraseña incorrectos', 401);
  }

  // El token guarda el id y el rol, y expira en 8 horas
  const token = jwt.sign(
    { id: encontrado.id, rol: encontrado.rol },
    process.env.JWT_SECRET,
    { expiresIn: '8h' }
  );

  return {
    token,
    usuario: {
      id: encontrado.id,
      usuario: encontrado.usuario,
      rol: encontrado.rol,
      imagen: encontrado.imagen,
    },
  };
}

async function perfil(id) {
  return usuariosModel.buscarPorId(id);
}

module.exports = { registrar, login, perfil, ROUNDS };
