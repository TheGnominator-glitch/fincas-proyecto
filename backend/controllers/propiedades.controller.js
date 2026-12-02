// Controlador de propiedades
const propiedadesService = require('../services/propiedades.service');

const TIPOS = ['vivienda', 'local', 'oficina'];
const CARGOS = ['ninguno', 'presidente', 'vocal'];

function esTextoValido(valor, maximo) {
  return typeof valor === 'string' && valor.trim().length > 0 && valor.trim().length <= maximo;
}

function esNumeroValido(valor, minimo) {
  return valor !== '' && valor !== null && valor !== undefined && !isNaN(Number(valor)) && Number(valor) >= minimo;
}

function esIdValido(valor) {
  return Number.isInteger(Number(valor)) && Number(valor) > 0;
}

function validarPropiedad(datos) {
  if (!esIdValido(datos.id_comunidad)) return 'Debe seleccionar una comunidad';
  if (!esIdValido(datos.id_propietario)) return 'Debe seleccionar un propietario';
  if (!esTextoValido(datos.portal, 5)) return 'El portal es obligatorio (máximo 5 caracteres)';
  if (!esTextoValido(datos.planta, 5)) return 'La planta es obligatoria (máximo 5 caracteres)';
  if (!esTextoValido(datos.letra, 2)) return 'La letra es obligatoria (máximo 2 caracteres)';
  if (!esNumeroValido(datos.porcentaje_participacion, 0) || Number(datos.porcentaje_participacion) > 100) {
    return 'El porcentaje de participación debe estar entre 0 y 100';
  }
  if (!esTextoValido(datos.cuenta_domiciliacion, 30)) return 'La cuenta de domiciliación es obligatoria (máximo 30 caracteres)';
  if (!TIPOS.includes(datos.tipo)) return 'El tipo debe ser vivienda, local u oficina';
  if (datos.cargo && !CARGOS.includes(datos.cargo)) return 'El cargo debe ser ninguno, presidente o vocal';

  // Campos que dependen del tipo
  if (datos.tipo === 'vivienda') {
    const habitaciones = Number(datos.num_habitaciones);
    if (!Number.isInteger(habitaciones) || habitaciones < 1 || habitaciones > 20) {
      return 'El número de habitaciones debe ser un entero entre 1 y 20';
    }
  }
  if (datos.tipo === 'local') {
    if (!esTextoValido(datos.tipo_comercio, 80)) return 'El tipo de comercio es obligatorio (máximo 80 caracteres)';
    if (datos.horario && (typeof datos.horario !== 'string' || datos.horario.trim().length > 50)) {
      return 'El horario puede tener máximo 50 caracteres';
    }
  }
  if (datos.tipo === 'oficina' && !esTextoValido(datos.actividad, 100)) {
    return 'La actividad es obligatoria (máximo 100 caracteres)';
  }
  return null;
}

// Separa los datos generales de la propiedad y los datos propios de su tipo
function separarDatos(datos) {
  const propiedad = {
    id_comunidad: Number(datos.id_comunidad),
    id_propietario: Number(datos.id_propietario),
    portal: datos.portal.trim(),
    planta: datos.planta.trim(),
    letra: datos.letra.trim().toUpperCase(),
    porcentaje_participacion: Number(datos.porcentaje_participacion),
    cuenta_domiciliacion: datos.cuenta_domiciliacion.trim(),
    tipo: datos.tipo,
    cargo: datos.cargo || 'ninguno',
  };
  const detalle = {
    num_habitaciones: Number(datos.num_habitaciones),
    tipo_comercio: datos.tipo_comercio ? datos.tipo_comercio.trim() : null,
    // Si el local no está en uso, el horario queda en NULL
    horario: datos.horario ? datos.horario.trim() : null,
    actividad: datos.actividad ? datos.actividad.trim() : null,
  };
  return { propiedad, detalle };
}

// Traduce los errores de MySQL a respuestas claras
function responderError(res, error, mensaje500) {
  if (error.estado) {
    return res.status(error.estado).json({ success: false, data: null, message: error.message });
  }
  if (error.errno === 1062) {
    return res.status(409).json({
      success: false,
      data: null,
      message: 'Ya existe una propiedad con ese portal, planta y letra en la comunidad',
    });
  }
  if (error.errno === 1452) {
    return res.status(400).json({ success: false, data: null, message: 'La comunidad o el propietario seleccionado no existe' });
  }
  console.error(error);
  res.status(500).json({ success: false, data: null, message: mensaje500 });
}

async function listar(req, res) {
  try {
    const pagina = Math.max(parseInt(req.query.pagina) || 1, 1);
    const limite = Math.min(Math.max(parseInt(req.query.limite) || 10, 1), 50);
    const filtros = {
      busqueda: req.query.busqueda ? req.query.busqueda.trim() : '',
      idComunidad: parseInt(req.query.idComunidad) || null,
      tipo: TIPOS.includes(req.query.tipo) ? req.query.tipo : '',
    };

    const resultado = await propiedadesService.listar(filtros, pagina, limite);
    res.status(200).json({ success: true, data: resultado, message: 'Propiedades obtenidas correctamente' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, data: null, message: 'Error al obtener las propiedades' });
  }
}

async function obtener(req, res) {
  try {
    const propiedad = await propiedadesService.obtener(req.params.id);
    if (!propiedad) {
      return res.status(404).json({ success: false, data: null, message: 'Propiedad no encontrada' });
    }
    res.status(200).json({ success: true, data: propiedad, message: 'Propiedad obtenida correctamente' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, data: null, message: 'Error al obtener la propiedad' });
  }
}

async function crear(req, res) {
  try {
    const error = validarPropiedad(req.body);
    if (error) {
      return res.status(400).json({ success: false, data: null, message: error });
    }

    const { propiedad, detalle } = separarDatos(req.body);
    const id = await propiedadesService.crear(propiedad, detalle);
    res.status(201).json({ success: true, data: { id }, message: 'Propiedad creada correctamente' });
  } catch (error) {
    responderError(res, error, 'Error al crear la propiedad');
  }
}

async function actualizar(req, res) {
  try {
    const error = validarPropiedad(req.body);
    if (error) {
      return res.status(400).json({ success: false, data: null, message: error });
    }

    const { propiedad, detalle } = separarDatos(req.body);
    const actualizado = await propiedadesService.actualizar(req.params.id, propiedad, detalle);
    if (!actualizado) {
      return res.status(404).json({ success: false, data: null, message: 'Propiedad no encontrada' });
    }
    res.status(200).json({ success: true, data: null, message: 'Propiedad actualizada correctamente' });
  } catch (error) {
    responderError(res, error, 'Error al actualizar la propiedad');
  }
}

async function eliminar(req, res) {
  try {
    const eliminado = await propiedadesService.eliminar(req.params.id);
    if (!eliminado) {
      return res.status(404).json({ success: false, data: null, message: 'Propiedad no encontrada' });
    }
    res.status(200).json({ success: true, data: null, message: 'Propiedad eliminada correctamente' });
  } catch (error) {
    // 1451: la propiedad tiene recibos de cuota registrados
    if (error.errno === 1451) {
      return res.status(409).json({
        success: false,
        data: null,
        message: 'No se puede eliminar: la propiedad tiene recibos de cuota registrados',
      });
    }
    console.error(error);
    res.status(500).json({ success: false, data: null, message: 'Error al eliminar la propiedad' });
  }
}

module.exports = { listar, obtener, crear, actualizar, eliminar };
