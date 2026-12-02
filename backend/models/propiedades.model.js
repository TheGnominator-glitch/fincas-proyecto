// Consultas SQL de propiedades y de sus tablas por tipo (viviendas, locales, oficinas)
const { db } = require('../config/db');

// Arma el WHERE de la lista según los filtros recibidos
function construirFiltros({ busqueda, idComunidad, tipo }) {
  const condiciones = [];
  const valores = [];

  if (busqueda) {
    condiciones.push("CONCAT(pt.nombre, ' ', pt.apellidos) LIKE ?");
    valores.push(`%${busqueda}%`);
  }
  if (idComunidad) {
    condiciones.push('p.id_comunidad = ?');
    valores.push(idComunidad);
  }
  if (tipo) {
    condiciones.push('p.tipo = ?');
    valores.push(tipo);
  }

  const where = condiciones.length > 0 ? `WHERE ${condiciones.join(' AND ')}` : '';
  return { where, valores };
}

async function contar(filtros) {
  const { where, valores } = construirFiltros(filtros);
  const [rows] = await db.query(
    `SELECT COUNT(*) AS total
     FROM propiedades p
     JOIN propietarios pt ON pt.id_propietario = p.id_propietario
     ${where}`,
    valores
  );
  return rows[0].total;
}

async function listar(filtros, limite, offset) {
  const { where, valores } = construirFiltros(filtros);
  const [rows] = await db.query(
    `SELECT p.id_propiedad, p.portal, p.planta, p.letra, p.tipo, p.cargo, p.porcentaje_participacion,
            c.nombre AS comunidad, CONCAT(pt.nombre, ' ', pt.apellidos) AS propietario
     FROM propiedades p
     JOIN comunidades c ON c.id_comunidad = p.id_comunidad
     JOIN propietarios pt ON pt.id_propietario = p.id_propietario
     ${where}
     ORDER BY c.nombre, p.portal, p.planta, p.letra
     LIMIT ? OFFSET ?`,
    [...valores, limite, offset]
  );
  return rows;
}

// Trae la propiedad con los datos de su tipo. Los campos de los otros tipos quedan en NULL.
async function obtenerPorId(id) {
  const [rows] = await db.query(
    `SELECT p.*, c.nombre AS comunidad, CONCAT(pt.nombre, ' ', pt.apellidos) AS propietario,
            v.num_habitaciones, l.tipo_comercio, l.horario, o.actividad
     FROM propiedades p
     JOIN comunidades c ON c.id_comunidad = p.id_comunidad
     JOIN propietarios pt ON pt.id_propietario = p.id_propietario
     LEFT JOIN viviendas v ON v.id_propiedad = p.id_propiedad
     LEFT JOIN locales l ON l.id_propiedad = p.id_propiedad
     LEFT JOIN oficinas o ON o.id_propiedad = p.id_propiedad
     WHERE p.id_propiedad = ?`,
    [id]
  );
  return rows[0];
}

// Busca si otra propiedad de la comunidad ya tiene el cargo de presidente
async function existePresidente(idComunidad, idExcluir) {
  const [rows] = await db.query(
    `SELECT id_propiedad FROM propiedades
     WHERE id_comunidad = ? AND cargo = 'presidente' AND id_propiedad <> ?`,
    [idComunidad, idExcluir || 0]
  );
  return rows.length > 0;
}

// Las funciones que escriben reciben la conexión de la transacción
async function crear(conexion, datos) {
  const [resultado] = await conexion.query(
    `INSERT INTO propiedades
       (id_comunidad, id_propietario, portal, planta, letra, porcentaje_participacion, cuenta_domiciliacion, tipo, cargo)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [datos.id_comunidad, datos.id_propietario, datos.portal, datos.planta, datos.letra,
      datos.porcentaje_participacion, datos.cuenta_domiciliacion, datos.tipo, datos.cargo]
  );
  return resultado.insertId;
}

async function actualizar(conexion, id, datos) {
  const [resultado] = await conexion.query(
    `UPDATE propiedades
     SET id_comunidad = ?, id_propietario = ?, portal = ?, planta = ?, letra = ?,
         porcentaje_participacion = ?, cuenta_domiciliacion = ?, tipo = ?, cargo = ?
     WHERE id_propiedad = ?`,
    [datos.id_comunidad, datos.id_propietario, datos.portal, datos.planta, datos.letra,
      datos.porcentaje_participacion, datos.cuenta_domiciliacion, datos.tipo, datos.cargo, id]
  );
  return resultado.affectedRows;
}

// Guarda los datos propios del tipo en su tabla
async function crearDetalle(conexion, id, tipo, detalle) {
  if (tipo === 'vivienda') {
    await conexion.query('INSERT INTO viviendas (id_propiedad, num_habitaciones) VALUES (?, ?)',
      [id, detalle.num_habitaciones]);
  } else if (tipo === 'local') {
    await conexion.query('INSERT INTO locales (id_propiedad, tipo_comercio, horario) VALUES (?, ?, ?)',
      [id, detalle.tipo_comercio, detalle.horario]);
  } else {
    await conexion.query('INSERT INTO oficinas (id_propiedad, actividad) VALUES (?, ?)',
      [id, detalle.actividad]);
  }
}

// Borra los datos de tipo antes de guardarlos de nuevo (por si el tipo cambió al editar)
async function borrarDetalle(conexion, id) {
  await conexion.query('DELETE FROM viviendas WHERE id_propiedad = ?', [id]);
  await conexion.query('DELETE FROM locales WHERE id_propiedad = ?', [id]);
  await conexion.query('DELETE FROM oficinas WHERE id_propiedad = ?', [id]);
}

// Los datos de tipo se borran solos por el ON DELETE CASCADE
async function eliminar(id) {
  const [resultado] = await db.query('DELETE FROM propiedades WHERE id_propiedad = ?', [id]);
  return resultado.affectedRows;
}

module.exports = {
  contar, listar, obtenerPorId, existePresidente, crear, actualizar, crearDetalle, borrarDetalle, eliminar,
};
