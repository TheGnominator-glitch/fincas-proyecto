// Lógica de negocio de propiedades
const { db } = require('../config/db');
const propiedadesModel = require('../models/propiedades.model');

// Crea un error con un código HTTP para que el controlador sepa qué responder
function errorConEstado(mensaje, estado) {
  const error = new Error(mensaje);
  error.estado = estado;
  return error;
}

async function listar(filtros, pagina, limite) {
  const offset = (pagina - 1) * limite;
  const total = await propiedadesModel.contar(filtros);
  const registros = await propiedadesModel.listar(filtros, limite, offset);
  return { registros, total, pagina, totalPaginas: Math.ceil(total / limite) };
}

async function obtener(id) {
  return propiedadesModel.obtenerPorId(id);
}

// Regla del negocio: cada comunidad tiene un solo presidente
async function validarPresidente(datos, idPropiedad) {
  if (datos.cargo !== 'presidente') return;
  const yaExiste = await propiedadesModel.existePresidente(datos.id_comunidad, idPropiedad);
  if (yaExiste) {
    throw errorConEstado('Esta comunidad ya tiene un presidente', 409);
  }
}

// La propiedad y los datos de su tipo se guardan juntos en una transacción
async function crear(datos, detalle) {
  await validarPresidente(datos, null);

  const conexion = await db.getConnection();
  try {
    await conexion.beginTransaction();
    const id = await propiedadesModel.crear(conexion, datos);
    await propiedadesModel.crearDetalle(conexion, id, datos.tipo, detalle);
    await conexion.commit();
    return id;
  } catch (error) {
    await conexion.rollback();
    throw error;
  } finally {
    conexion.release();
  }
}

// Devuelve false si la propiedad no existe
async function actualizar(id, datos, detalle) {
  await validarPresidente(datos, id);

  const conexion = await db.getConnection();
  try {
    await conexion.beginTransaction();
    const filas = await propiedadesModel.actualizar(conexion, id, datos);
    if (filas === 0) {
      await conexion.rollback();
      return false;
    }
    await propiedadesModel.borrarDetalle(conexion, id);
    await propiedadesModel.crearDetalle(conexion, id, datos.tipo, detalle);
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
  const filas = await propiedadesModel.eliminar(id);
  return filas > 0;
}

module.exports = { listar, obtener, crear, actualizar, eliminar };
