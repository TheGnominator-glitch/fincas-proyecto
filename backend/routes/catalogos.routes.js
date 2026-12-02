// Rutas de catálogos: /api/catalogos
const express = require('express');
const catalogosController = require('../controllers/catalogos.controller');
const verifyToken = require('../middleware/verifyToken');

const router = express.Router();

router.get('/', verifyToken, catalogosController.obtenerTodos);

module.exports = router;
