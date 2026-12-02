// Verifica que la petición traiga un JWT válido en el header Authorization
const jwt = require('jsonwebtoken');

function verifyToken(req, res, next) {
  const header = req.headers.authorization;

  // El header debe tener la forma: Bearer <token>
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, data: null, message: 'Token no proporcionado' });
  }

  const token = header.split(' ')[1];

  try {
    // Si el token es válido, guardamos sus datos ({ id, rol }) para usarlos en el controlador
    req.usuario = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch (error) {
    // jwt.verify lanza un error si el token fue alterado o ya expiró
    const message = error.name === 'TokenExpiredError' ? 'La sesión expiró, inicia sesión de nuevo' : 'Token inválido';
    return res.status(401).json({ success: false, data: null, message });
  }
}

module.exports = verifyToken;
