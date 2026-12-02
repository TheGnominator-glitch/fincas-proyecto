// Rutas de gestión de usuarios: /api/usuarios
const express = require('express');
const usuariosController = require('../controllers/usuarios.controller');
const verifyToken = require('../middleware/verifyToken');
const checkRole = require('../middleware/checkRole');

const router = express.Router();

// Todas las rutas de este archivo son solo para admin
router.use(verifyToken, checkRole('admin'));

router.get('/', usuariosController.listar);
router.get('/:id', usuariosController.obtener);
router.post('/', usuariosController.crear);
router.put('/:id', usuariosController.actualizar);
router.delete('/:id', usuariosController.eliminar);

module.exports = router;
