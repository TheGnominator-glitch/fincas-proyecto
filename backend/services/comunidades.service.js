// Lógica de negocio de comunidades
const { db } = require('../config/db');
const comunidadesModel = require('../models/comunidades.model');

async function listar(filtros, pagina, limite) {
  const offset = (pagina - 1) * limite;
  const total = await comunidadesModel.contar(filtros);
  const registros = await comunidadesModel.listar(filtros, limite, offset);
  return { registros, total, pagina, totalPaginas: Math.ceil(total / limite) };
}

async function obtener(id) {
  return comunidadesModel.obtenerPorId(id);
}

// La comunidad y su cuenta se guardan juntas: si una falla, no se guarda ninguna
async function crear(comunidad, cuenta) {
  const conexion = await db.getConnection();
  try {
    await conexion.beginTransaction();
    const id = await comunidadesModel.crear(conexion, comunidad);
    await comunidadesModel.crearCuenta(conexion, id, cuenta);
    await conexion.commit();
    return id;
  } catch (error) {
    await conexion.rollback();
    throw error;
  } finally {
    conexion.release();
  }
}

// Devuelve false si la comunidad no existe
async function actualizar(id, comunidad, cuenta) {
  const conexion = await db.getConnection();
  try {
    await conexion.beginTransaction();
    const filas = await comunidadesModel.actualizar(conexion, id, comunidad);
    if (filas === 0) {
      await conexion.rollback();
      return false;
    }
    await comunidadesModel.actualizarCuenta(conexion, id, cuenta);
    await conexion.commit();
    return true;
  } catch (error) {
    await conexion.rollback();
    throw error;
  } finally {
    conexion.release();
  }
}

async function eliminar(id) {
  const filas = await comunidadesModel.eliminar(id);
  return filas > 0;
}

module.exports = { listar, obtener, crear, actualizar, eliminar };
