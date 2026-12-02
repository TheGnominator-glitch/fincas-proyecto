// Lógica de negocio de los recibos de cuota
const recibosModel = require('../models/recibos.model');

async function listar(filtros, pagina, limite) {
  const offset = (pagina - 1) * limite;
  const total = await recibosModel.contar(filtros);
  const registros = await recibosModel.listar(filtros, limite, offset);
  return { registros, total, pagina, totalPaginas: Math.ceil(total / limite) };
}

async function obtener(id) {
  return recibosModel.obtenerPorId(id);
}

async function crear(datos) {
  return recibosModel.crear(datos);
}

async function actualizar(id, datos) {
  const filas = await recibosModel.actualizar(id, datos);
  return filas > 0;
}

async function eliminar(id) {
  const filas = await recibosModel.eliminar(id);
  return filas > 0;
}

module.exports = { listar, obtener, crear, actualizar, eliminar };
