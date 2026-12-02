// Rutas de estadísticas: /api/estadisticas
const express = require('express');
const estadisticasController = require('../controllers/estadisticas.controller');
const verifyToken = require('../middleware/verifyToken');

const router = express.Router();

router.get('/', verifyToken, estadisticasController.obtener);

module.exports = router;
