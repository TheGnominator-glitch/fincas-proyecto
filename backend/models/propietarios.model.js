// Consultas SQL de propietarios
const { db } = require('../config/db');

// Arma el WHERE de la lista según la búsqueda
function construirFiltros({ busqueda }) {
  const condiciones = [];
  const valores = [];

  if (busqueda) {
    condiciones.push('(p.nombre LIKE ? OR p.apellidos LIKE ? OR p.telefono LIKE ?)');
    valores.push(`%${busqueda}%`, `%${busqueda}%`, `%${busqueda}%`);
  }

  const where = condiciones.length > 0 ? `WHERE ${condiciones.join(' AND ')}` : '';
  return { where, valores };
}

async function contar(filtros) {
  const { where, valores } = construirFiltros(filtros);
  const [rows] = await db.query(`SELECT COUNT(*) AS total FROM propietarios p ${where}`, valores);
  return rows[0].total;
}

// Incluye cuántas propiedades tiene cada propietario
async function listar(filtros, limite, offset) {
  const { where, valores } = construirFiltros(filtros);
  const [rows] = await db.query(
    `SELECT p.*,
            (SELECT COUNT(*) FROM propiedades pr WHERE pr.id_propietario = p.id_propietario) AS num_propiedades
     FROM propietarios p
     ${where}
     ORDER BY p.apellidos, p.nombre
     LIMIT ? OFFSET ?`,
    [...valores, limite, offset]
  );
  return rows;
}

async function obtenerPorId(id) {
  const [rows] = await db.query('SELECT * FROM propietarios WHERE id_propietario = ?', [id]);
  return rows[0];
}

async function crear(datos) {
  const [resultado] = await db.query(
    'INSERT INTO propietarios (nombre, apellidos, direccion, telefono) VALUES (?, ?, ?, ?)',
    [datos.nombre, datos.apellidos, datos.direccion, datos.telefono]
  );
  return resultado.insertId;
}

async function actualizar(id, datos) {
  const [resultado] = await db.query(
    'UPDATE propietarios SET nombre = ?, apellidos = ?, direccion = ?, telefono = ? WHERE id_propietario = ?',
    [datos.nombre, datos.apellidos, datos.direccion, datos.telefono, id]
  );
  return resultado.affectedRows;
}

async function eliminar(id) {
  const [resultado] = await db.query('DELETE FROM propietarios WHERE id_propietario = ?', [id]);
  return resultado.affectedRows;
}

module.exports = { contar, listar, obtenerPorId, crear, actualizar, eliminar };
