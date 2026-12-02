// Consultas SQL de comunidades y de su cuenta bancaria
const { db } = require('../config/db');

// Arma el WHERE de la lista según los filtros recibidos
function construirFiltros({ busqueda, idAbogado }) {
  const condiciones = [];
  const valores = [];

  if (busqueda) {
    condiciones.push('(c.nombre LIKE ? OR c.poblacion LIKE ?)');
    valores.push(`%${busqueda}%`, `%${busqueda}%`);
  }
  if (idAbogado) {
    condiciones.push('c.id_abogado = ?');
    valores.push(idAbogado);
  }

  const where = condiciones.length > 0 ? `WHERE ${condiciones.join(' AND ')}` : '';
  return { where, valores };
}

async function contar(filtros) {
  const { where, valores } = construirFiltros(filtros);
  const [rows] = await db.query(`SELECT COUNT(*) AS total FROM comunidades c ${where}`, valores);
  return rows[0].total;
}

async function listar(filtros, limite, offset) {
  const { where, valores } = construirFiltros(filtros);
  const [rows] = await db.query(
    `SELECT c.id_comunidad, c.nombre, c.poblacion, c.honorarios_anuales,
            a.nombre AS abogado, b.nombre AS banco, cb.saldo
     FROM comunidades c
     JOIN abogados a ON a.id_abogado = c.id_abogado
     LEFT JOIN cuentas_bancarias cb ON cb.id_comunidad = c.id_comunidad
     LEFT JOIN bancos b ON b.id_banco = cb.id_banco
     ${where}
     ORDER BY c.nombre
     LIMIT ? OFFSET ?`,
    [...valores, limite, offset]
  );
  return rows;
}

// Trae la comunidad con los datos de su cuenta bancaria
async function obtenerPorId(id) {
  const [rows] = await db.query(
    `SELECT c.*, a.nombre AS abogado,
            cb.id_banco, b.nombre AS banco, cb.sucursal, cb.digito_control, cb.numero_cuenta, cb.saldo
     FROM comunidades c
     JOIN abogados a ON a.id_abogado = c.id_abogado
     LEFT JOIN cuentas_bancarias cb ON cb.id_comunidad = c.id_comunidad
     LEFT JOIN bancos b ON b.id_banco = cb.id_banco
     WHERE c.id_comunidad = ?`,
    [id]
  );
  return rows[0];
}

// Las funciones que escriben reciben la conexión de la transacción
async function crear(conexion, datos) {
  const [resultado] = await conexion.query(
    `INSERT INTO comunidades (nombre, calle, codigo_postal, poblacion, honorarios_anuales, id_abogado)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [datos.nombre, datos.calle, datos.codigo_postal, datos.poblacion, datos.honorarios_anuales, datos.id_abogado]
  );
  return resultado.insertId;
}

async function crearCuenta(conexion, idComunidad, cuenta) {
  await conexion.query(
    `INSERT INTO cuentas_bancarias (id_banco, id_comunidad, sucursal, digito_control, numero_cuenta, saldo)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [cuenta.id_banco, idComunidad, cuenta.sucursal, cuenta.digito_control, cuenta.numero_cuenta, cuenta.saldo]
  );
}

async function actualizar(conexion, id, datos) {
  const [resultado] = await conexion.query(
    `UPDATE comunidades
     SET nombre = ?, calle = ?, codigo_postal = ?, poblacion = ?, honorarios_anuales = ?, id_abogado = ?
     WHERE id_comunidad = ?`,
    [datos.nombre, datos.calle, datos.codigo_postal, datos.poblacion, datos.honorarios_anuales, datos.id_abogado, id]
  );
  return resultado.affectedRows;
}

async function actualizarCuenta(conexion, idComunidad, cuenta) {
  await conexion.query(
    `UPDATE cuentas_bancarias
     SET id_banco = ?, sucursal = ?, digito_control = ?, numero_cuenta = ?, saldo = ?
     WHERE id_comunidad = ?`,
    [cuenta.id_banco, cuenta.sucursal, cuenta.digito_control, cuenta.numero_cuenta, cuenta.saldo, idComunidad]
  );
}

// La cuenta y los contratos se borran solos por el ON DELETE CASCADE
async function eliminar(id) {
  const [resultado] = await db.query('DELETE FROM comunidades WHERE id_comunidad = ?', [id]);
  return resultado.affectedRows;
}

module.exports = { contar, listar, obtenerPorId, crear, crearCuenta, actualizar, actualizarCuenta, eliminar };
