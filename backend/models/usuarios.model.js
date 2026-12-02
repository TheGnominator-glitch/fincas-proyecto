// Consultas SQL de la tabla usuarios
const { db } = require('../config/db');

// Busca un usuario por su nombre, incluyendo la contraseña cifrada (solo para el login)
async function buscarPorUsuario(usuario) {
  const [rows] = await db.query('SELECT * FROM usuarios WHERE usuario = ?', [usuario]);
  return rows[0];
}

// Busca un usuario por id sin devolver la contraseña
async function buscarPorId(id) {
  const [rows] = await db.query(
    'SELECT id, usuario, imagen, rol, creado_en FROM usuarios WHERE id = ?',
    [id]
  );
  return rows[0];
}

// Arma el WHERE de la lista según los filtros recibidos
function construirFiltros({ busqueda, rol }) {
  const condiciones = [];
  const valores = [];

  if (busqueda) {
    condiciones.push('usuario LIKE ?');
    valores.push(`%${busqueda}%`);
  }
  if (rol) {
    condiciones.push('rol = ?');
    valores.push(rol);
  }

  const where = condiciones.length > 0 ? `WHERE ${condiciones.join(' AND ')}` : '';
  return { where, valores };
}

async function contar(filtros) {
  const { where, valores } = construirFiltros(filtros);
  const [rows] = await db.query(`SELECT COUNT(*) AS total FROM usuarios ${where}`, valores);
  return rows[0].total;
}

async function listar(filtros, limite, offset) {
  const { where, valores } = construirFiltros(filtros);
  const [rows] = await db.query(
    `SELECT id, usuario, imagen, rol, creado_en FROM usuarios ${where}
     ORDER BY id DESC LIMIT ? OFFSET ?`,
    [...valores, limite, offset]
  );
  return rows;
}

async function crear({ usuario, password, imagen, rol }) {
  const [resultado] = await db.query(
    'INSERT INTO usuarios (usuario, password, imagen, rol) VALUES (?, ?, ?, ?)',
    [usuario, password, imagen, rol]
  );
  return resultado.insertId;
}

// La contraseña solo se actualiza si viene una nueva
async function actualizar(id, { usuario, password, imagen, rol }) {
  if (password) {
    const [resultado] = await db.query(
      'UPDATE usuarios SET usuario = ?, password = ?, imagen = ?, rol = ? WHERE id = ?',
      [usuario, password, imagen, rol, id]
    );
    return resultado.affectedRows;
  }
  const [resultado] = await db.query(
    'UPDATE usuarios SET usuario = ?, imagen = ?, rol = ? WHERE id = ?',
    [usuario, imagen, rol, id]
  );
  return resultado.affectedRows;
}

async function eliminar(id) {
  const [resultado] = await db.query('DELETE FROM usuarios WHERE id = ?', [id]);
  return resultado.affectedRows;
}

module.exports = { buscarPorUsuario, buscarPorId, contar, listar, crear, actualizar, eliminar };
