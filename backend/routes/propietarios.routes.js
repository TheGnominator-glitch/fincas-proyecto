// Rutas de propietarios: /api/propietarios
const express = require('express');
const propietariosController = require('../controllers/propietarios.controller');
const verifyToken = require('../middleware/verifyToken');
const checkRole = require('../middleware/checkRole');

const router = express.Router();

router.get('/', verifyToken, propietariosController.listar);
router.get('/:id', verifyToken, propietariosController.obtener);
router.post('/', verifyToken, checkRole('admin', 'moderador'), propietariosController.crear);
router.put('/:id', verifyToken, checkRole('admin', 'moderador'), propietariosController.actualizar);
router.delete('/:id', verifyToken, checkRole('admin'), propietariosController.eliminar);

module.exports = router;
