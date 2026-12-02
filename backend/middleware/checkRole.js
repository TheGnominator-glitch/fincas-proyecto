// Permite el paso solo a los roles indicados. Se usa siempre después de verifyToken.
// Ejemplo: checkRole('admin', 'moderador')
function checkRole(...rolesPermitidos) {
  return (req, res, next) => {
    if (!rolesPermitidos.includes(req.usuario.rol)) {
      return res.status(403).json({
        success: false,
        data: null,
        message: 'No tienes permiso para realizar esta acción',
      });
    }
    next();
  };
}

module.exports = checkRole;
