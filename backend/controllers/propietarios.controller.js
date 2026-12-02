// Controlador de propietarios
const propietariosService = require('../services/propietarios.service');

function esTextoValido(valor, maximo) {
  return typeof valor === 'string' && valor.trim().length > 0 && valor.trim().length <= maximo;
}

function validarPropietario(datos) {
  if (!esTextoValido(datos.nombre, 60)) return 'El nombre es obligatorio (máximo 60 caracteres)';
  if (!esTextoValido(datos.apellidos, 80)) return 'Los apellidos son obligatorios (máximo 80 caracteres)';
  if (!esTextoValido(datos.direccion, 150)) return 'La dirección es obligatoria (máximo 150 caracteres)';
  if (!/^\d{7,15}$/.test(datos.telefono)) return 'El teléfono debe tener entre 7 y 15 dígitos, sin espacios';
  return null;
}

function limpiarDatos(datos) {
  return {
    nombre: datos.nombre.trim(),
    apellidos: datos.apellidos.trim(),
    direccion: datos.direccion.trim(),
    telefono: datos.telefono,
  };
}

async function listar(req, res) {
  try {
    const pagina = Math.max(parseInt(req.query.pagina) || 1, 1);
    const limite = Math.min(Math.max(parseInt(req.query.limite) || 10, 1), 50);
    const filtros = { busqueda: req.query.busqueda ? req.query.busqueda.trim() : '' };

    const resultado = await propietariosService.listar(filtros, pagina, limite);
    res.status(200).json({ success: true, data: resultado, message: 'Propietarios obtenidos correctamente' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, data: null, message: 'Error al obtener los propietarios' });
  }
}

async function obtener(req, res) {
  try {
    const propietario = await propietariosService.obtener(req.params.id);
    if (!propietario) {
      return res.status(404).json({ success: false, data: null, message: 'Propietario no encontrado' });
    }
    res.status(200).json({ success: true, data: propietario, message: 'Propietario obtenido correctamente' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, data: null, message: 'Error al obtener el propietario' });
  }
}

async function crear(req, res) {
  try {
    const error = validarPropietario(req.body);
    if (error) {
      return res.status(400).json({ success: false, data: null, message: error });
    }

    const id = await propietariosService.crear(limpiarDatos(req.body));
    res.status(201).json({ success: true, data: { id }, message: 'Propietario creado correctamente' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, data: null, message: 'Error al crear el propietario' });
  }
}

async function actualizar(req, res) {
  try {
    const error = validarPropietario(req.body);
    if (error) {
      return res.status(400).json({ success: false, data: null, message: error });
    }

    const actualizado = await propietariosService.actualizar(req.params.id, limpiarDatos(req.body));
    if (!actualizado) {
      return res.status(404).json({ success: false, data: null, message: 'Propietario no encontrado' });
    }
    res.status(200).json({ success: true, data: null, message: 'Propietario actualizado correctamente' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, data: null, message: 'Error al actualizar el propietario' });
  }
}

async function eliminar(req, res) {
  try {
    const eliminado = await propietariosService.eliminar(req.params.id);
    if (!eliminado) {
      return res.status(404).json({ success: false, data: null, message: 'Propietario no encontrado' });
    }
    res.status(200).json({ success: true, data: null, message: 'Propietario eliminado correctamente' });
  } catch (error) {
    // 1451: el propietario tiene propiedades registradas
    if (error.errno === 1451) {
      return res.status(409).json({
        success: false,
        data: null,
        message: 'No se puede eliminar: el propietario tiene propiedades registradas',
      });
    }
    console.error(error);
    res.status(500).json({ success: false, data: null, message: 'Error al eliminar el propietario' });
  }
}

module.exports = { listar, obtener, crear, actualizar, eliminar };
