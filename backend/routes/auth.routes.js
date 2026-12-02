// Rutas de autenticación: /api/auth
const express = require('express');
const authController = require('../controllers/auth.controller');
const verifyToken = require('../middleware/verifyToken');

const router = express.Router();

// Rutas públicas
router.post('/register', authController.registrar);
router.post('/login', authController.login);

// Ruta protegida: necesita el token
router.get('/perfil', verifyToken, authController.perfil);

module.exports = router;
