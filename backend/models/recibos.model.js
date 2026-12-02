// Consultas SQL de los recibos de cuota (ingresos de cada comunidad)
const { db } = require('../config/db');

// Arma el WHERE de la lista según los filtros recibidos
function construirFiltros({ busqueda, idComunidad, estado, anio, trimestre }) {
  const condiciones = [];
  const valores = [];

  if (busqueda) {
    condiciones.push('r.numero_recibo LIKE ?');
    valores.push(`%${busqueda}%`);
  }
  if (idComunidad) {
    condiciones.push('p.id_comunidad = ?');
    valores.push(idComunidad);
  }
  if (estado === 'cobrado') {
    condiciones.push('r.cobrado = 1');
  }
  if (estado === 'pendiente') {
    condiciones.push('r.cobrado = 0');
  }
  if (anio) {
    condiciones.push('YEAR(r.fecha) = ?');
    valores.push(anio);
  }
  // Con QUARTER se puede sacar la relación de impagados de cada trimestre
  if (trimestre) {
    condiciones.push('QUARTER(r.fecha) = ?');
    valores.push(trimestre);
  }

  const where = condiciones.length > 0 ? `WHERE ${condiciones.join(' AND ')}` : '';
  return { where, valores };
}

async function contar(filtros) {
  const { where, valores } = construirFiltros(filtros);
  const [rows] = await db.query(
    `SELECT COUNT(*) AS total
     FROM recibos_cuota r
     JOIN propiedades p ON p.id_propiedad = r.id_propiedad
     ${where}`,
    valores
  );
  return rows[0].total;
}

async function listar(filtros, limite, offset) {
  const { where, valores } = construirFiltros(filtros);
  const [rows] = await db.query(
    `SELECT r.id_recibo, r.numero_recibo, r.fecha, r.importe, r.cobrado,
            p.portal, p.planta, p.letra, c.nombre AS comunidad,
            CONCAT(pt.nombre, ' ', pt.apellidos) AS propietario
     FROM recibos_cuota r
     JOIN propiedades p ON p.id_propiedad = r.id_propiedad
     JOIN comunidades c ON c.id_comunidad = p.id_comunidad
     JOIN propietarios pt ON pt.id_propietario = p.id_propietario
     ${where}
     ORDER BY r.fecha DESC, r.numero_recibo DESC
     LIMIT ? OFFSET ?`,
    [...valores, limite, offset]
  );
  return rows;
}

async function obtenerPorId(id) {
  const [rows] = await db.query(
    `SELECT r.*, p.id_comunidad, c.nombre AS comunidad
     FROM recibos_cuota r
     JOIN propiedades p ON p.id_propiedad = r.id_propiedad
     JOIN comunidades c ON c.id_comunidad = p.id_comunidad
     WHERE r.id_recibo = ?`,
    [id]
  );
  return rows[0];
}

async function crear(datos) {
  const [resultado] = await db.query(
    'INSERT INTO recibos_cuota (id_propiedad, numero_recibo, fecha, importe, cobrado) VALUES (?, ?, ?, ?, ?)',
    [datos.id_propiedad, datos.numero_recibo, datos.fecha, datos.importe, datos.cobrado]
  );
  return resultado.insertId;
}

async function actualizar(id, datos) {
  const [resultado] = await db.query(
    `UPDATE recibos_cuota
     SET id_propiedad = ?, numero_recibo = ?, fecha = ?, importe = ?, cobrado = ?
     WHERE id_recibo = ?`,
    [datos.id_propiedad, datos.numero_recibo, datos.fecha, datos.importe, datos.cobrado, id]
  );
  return resultado.affectedRows;
}

async function eliminar(id) {
  const [resultado] = await db.query('DELETE FROM recibos_cuota WHERE id_recibo = ?', [id]);
  return resultado.affectedRows;
}

module.exports = { contar, listar, obtenerPorId, crear, actualizar, eliminar };
