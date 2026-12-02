// Listas cortas para llenar los selects de los formularios
const { db } = require('../config/db');

async function listarAbogados() {
  const [rows] = await db.query('SELECT id_abogado AS id, nombre FROM abogados ORDER BY nombre');
  return rows;
}

async function listarBancos() {
  const [rows] = await db.query('SELECT id_banco AS id, nombre FROM bancos ORDER BY nombre');
  return rows;
}

async function listarComunidades() {
  const [rows] = await db.query('SELECT id_comunidad AS id, nombre FROM comunidades ORDER BY nombre');
  return rows;
}

async function listarPropietarios() {
  const [rows] = await db.query(
    "SELECT id_propietario AS id, CONCAT(apellidos, ', ', nombre) AS nombre FROM propietarios ORDER BY apellidos, nombre"
  );
  return rows;
}

// Cada propiedad con su comunidad, para el select del formulario de recibos
async function listarPropiedades() {
  const [rows] = await db.query(
    `SELECT p.id_propiedad AS id, p.id_comunidad, c.nombre AS comunidad,
            CONCAT('Portal ', p.portal, ', planta ', p.planta, ', letra ', p.letra) AS nombre
     FROM propiedades p
     JOIN comunidades c ON c.id_comunidad = p.id_comunidad
     ORDER BY c.nombre, p.portal, p.planta, p.letra`
  );
  return rows;
}

module.exports = { listarAbogados, listarBancos, listarComunidades, listarPropietarios, listarPropiedades };
