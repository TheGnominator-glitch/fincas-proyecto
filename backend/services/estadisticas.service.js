// Arma los datos del dashboard
const estadisticasModel = require('../models/estadisticas.model');

async function obtener() {
  const totales = await estadisticasModel.obtenerTotales();
  const ultimosRecibos = await estadisticasModel.obtenerUltimosRecibos();
  return { ...totales, ultimos_recibos: ultimosRecibos };
}

module.exports = { obtener };
