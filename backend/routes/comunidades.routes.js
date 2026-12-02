// Rutas de comunidades: /api/comunidades
const express = require('express');
const comunidadesController = require('../controllers/comunidades.controller');
const verifyToken = require('../middleware/verifyToken');
const checkRole = require('../middleware/checkRole');

const router = express.Router();

// Todos los roles pueden consultar
router.get('/', verifyToken, comunidadesController.listar);
router.get('/:id', verifyToken, comunidadesController.obtener);

// Solo admin y moderador pueden crear y editar
router.post('/', verifyToken, checkRole('admin', 'moderador'), comunidadesController.crear);
router.put('/:id', verifyToken, checkRole('admin', 'moderador'), comunidadesController.actualizar);

// Solo admin puede eliminar
router.delete('/:id', verifyToken, checkRole('admin'), comunidadesController.eliminar);

module.exports = router;
