// Rutas de recibos de cuota: /api/recibos
const express = require('express');
const recibosController = require('../controllers/recibos.controller');
const verifyToken = require('../middleware/verifyToken');
const checkRole = require('../middleware/checkRole');

const router = express.Router();

router.get('/', verifyToken, recibosController.listar);
router.get('/:id', verifyToken, recibosController.obtener);
router.post('/', verifyToken, checkRole('admin', 'moderador'), recibosController.crear);
router.put('/:id', verifyToken, checkRole('admin', 'moderador'), recibosController.actualizar);
router.delete('/:id', verifyToken, checkRole('admin'), recibosController.eliminar);

module.exports = router;
