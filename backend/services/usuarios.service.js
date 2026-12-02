// Lógica de negocio de la gestión de usuarios (solo admin)
const bcrypt = require('bcrypt');
const usuariosModel = require('../models/usuarios.model');
const { ROUNDS } = require('./auth.service');

// Crea un error con un código HTTP para que el controlador sepa qué responder
function errorConEstado(mensaje, estado) {
  const error = new Error(mensaje);
  error.estado = estado;
  return error;
}

async function listar(filtros, pagina, limite) {
  const offset = (pagina - 1) * limite;
  const total = await usuariosModel.contar(filtros);
  const registros = await usuariosModel.listar(filtros, limite, offset);
  return { registros, total, pagina, totalPaginas: Math.ceil(total / limite) };
}

async function obtener(id) {
  return usuariosModel.buscarPorId(id);
}

async function crear(datos) {
  const hash = await bcrypt.hash(datos.password, ROUNDS);
  return usuariosModel.crear({ ...datos, password: hash });
}

// idAdmin es el id del admin que hace la petición (sale del token)
async function actualizar(id, datos, idAdmin) {
  // Un admin no puede quitarse su propio rol, para no quedar sin acceso a esta pantalla
  if (Number(id) === idAdmin && datos.rol !== 'admin') {
    throw errorConEstado('No puedes cambiar tu propio rol de administrador', 400);
  }

  // Solo se cifra y guarda la contraseña si se escribió una nueva
  const password = datos.password ? await bcrypt.hash(datos.password, ROUNDS) : null;
  const filas = await usuariosModel.actualizar(id, { ...datos, password });
  return filas > 0;
}

async function eliminar(id, idAdmin) {
  if (Number(id) === idAdmin) {
    throw errorConEstado('No puedes eliminar tu propio usuario', 400);
  }
  const filas = await usuariosModel.eliminar(id);
  return filas > 0;
}

module.exports = { listar, obtener, crear, actualizar, eliminar };
