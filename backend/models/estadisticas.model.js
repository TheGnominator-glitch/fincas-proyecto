// Consultas para las tarjetas del dashboard
const { db } = require('../config/db');

// Totales generales en una sola consulta, usando subconsultas
async function obtenerTotales() {
  const [rows] = await db.query(
    `SELECT
       (SELECT COUNT(*) FROM comunidades) AS total_comunidades,
       (SELECT COUNT(*) FROM propiedades) AS total_propiedades,
       (SELECT COUNT(*) FROM propietarios) AS total_propietarios,
       (SELECT COUNT(*) FROM recibos_cuota WHERE cobrado = 0) AS recibos_pendientes,
       (SELECT COALESCE(SUM(importe), 0) FROM recibos_cuota WHERE cobrado = 0) AS importe_pendiente,
       (SELECT COALESCE(SUM(saldo), 0) FROM cuentas_bancarias) AS saldo_total`
  );
  return rows[0];
}

// Los cinco recibos de cuota más recientes
async function obtenerUltimosRecibos() {
  const [rows] = await db.query(
    `SELECT r.id_recibo, r.numero_recibo, r.fecha, r.importe, r.cobrado,
            c.nombre AS comunidad, p.portal, p.planta, p.letra
     FROM recibos_cuota r
     JOIN propiedades p ON p.id_propiedad = r.id_propiedad
     JOIN comunidades c ON c.id_comunidad = p.id_comunidad
     ORDER BY r.fecha DESC, r.id_recibo DESC
     LIMIT 5`
  );
  return rows;
}

module.exports = { obtenerTotales, obtenerUltimosRecibos };
