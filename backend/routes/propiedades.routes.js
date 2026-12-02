// Rutas de propiedades: /api/propiedades
const express = require('express');
const propiedadesController = require('../controllers/propiedades.controller');
const verifyToken = require('../middleware/verifyToken');
const checkRole = require('../middleware/checkRole');

const router = express.Router();

router.get('/', verifyToken, propiedadesController.listar);
router.get('/:id', verifyToken, propiedadesController.obtener);
router.post('/', verifyToken, checkRole('admin', 'moderador'), propiedadesController.crear);
router.put('/:id', verifyToken, checkRole('admin', 'moderador'), propiedadesController.actualizar);
router.delete('/:id', verifyToken, checkRole('admin'), propiedadesController.eliminar);

module.exports = router;
