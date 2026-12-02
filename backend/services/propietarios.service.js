// Lógica de negocio de propietarios
const propietariosModel = require('../models/propietarios.model');

async function listar(filtros, pagina, limite) {
  const offset = (pagina - 1) * limite;
  const total = await propietariosModel.contar(filtros);
  const registros = await propietariosModel.listar(filtros, limite, offset);
  return { registros, total, pagina, totalPaginas: Math.ceil(total / limite) };
}

async function obtener(id) {
  return propietariosModel.obtenerPorId(id);
}

async function crear(datos) {
  return propietariosModel.crear(datos);
}

async function actualizar(id, datos) {
  const filas = await propietariosModel.actualizar(id, datos);
  return filas > 0;
}

async function eliminar(id) {
  const filas = await propietariosModel.eliminar(id);
  return filas > 0;
}

module.exports = { listar, obtener, crear, actualizar, eliminar };
