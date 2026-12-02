// Controlador de estadísticas del dashboard
const estadisticasService = require('../services/estadisticas.service');

async function obtener(req, res) {
  try {
    const estadisticas = await estadisticasService.obtener();
    res.status(200).json({ success: true, data: estadisticas, message: 'Estadísticas obtenidas correctamente' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, data: null, message: 'Error al obtener las estadísticas' });
  }
}

module.exports = { obtener };
