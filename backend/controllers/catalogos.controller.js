// Controlador de catálogos (listas para los selects)
const catalogosService = require('../services/catalogos.service');

async function obtenerTodos(req, res) {
  try {
    const catalogos = await catalogosService.obtenerTodos();
    res.status(200).json({ success: true, data: catalogos, message: 'Catálogos obtenidos correctamente' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, data: null, message: 'Error al obtener los catálogos' });
  }
}

module.exports = { obtenerTodos };
