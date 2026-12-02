// Controlador de recibos de cuota
const recibosService = require('../services/recibos.service');

function esTextoValido(valor, maximo) {
  return typeof valor === 'string' && valor.trim().length > 0 && valor.trim().length <= maximo;
}

function esIdValido(valor) {
  return Number.isInteger(Number(valor)) && Number(valor) > 0;
}

// Comprueba que la fecha tenga formato AAAA-MM-DD y que exista (por ejemplo, no 2026-02-30)
function esFechaValida(valor) {
  if (typeof valor !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(valor)) return false;
  const fecha = new Date(`${valor}T00:00:00Z`);
  return !isNaN(fecha.getTime()) && fecha.toISOString().startsWith(valor);
}

function validarRecibo(datos) {
  if (!esIdValido(datos.id_propiedad)) return 'Debe seleccionar una propiedad';
  if (!esTextoValido(datos.numero_recibo, 20)) return 'El número de recibo es obligatorio (máximo 20 caracteres)';
  if (!esFechaValida(datos.fecha)) return 'La fecha no es válida';
  if (datos.importe === '' || isNaN(Number(datos.importe)) || Number(datos.importe) <= 0) {
    return 'El importe debe ser un número mayor que 0';
  }
  return null;
}

function limpiarDatos(datos) {
  return {
    id_propiedad: Number(datos.id_propiedad),
    numero_recibo: datos.numero_recibo.trim(),
    fecha: datos.fecha,
    importe: Number(datos.importe),
    // Acepta true/false o 1/0 y lo guarda como 1 o 0
    cobrado: datos.cobrado === true || datos.cobrado === 1 || datos.cobrado === '1' ? 1 : 0,
  };
}

async function listar(req, res) {
  try {
    const pagina = Math.max(parseInt(req.query.pagina) || 1, 1);
    const limite = Math.min(Math.max(parseInt(req.query.limite) || 10, 1), 50);
    const trimestre = parseInt(req.query.trimestre);
    const filtros = {
      busqueda: req.query.busqueda ? req.query.busqueda.trim() : '',
      idComunidad: parseInt(req.query.idComunidad) || null,
      estado: req.query.estado,
      anio: parseInt(req.query.anio) || null,
      trimestre: trimestre >= 1 && trimestre <= 4 ? trimestre : null,
    };

    const resultado = await recibosService.listar(filtros, pagina, limite);
    res.status(200).json({ success: true, data: resultado, message: 'Recibos obtenidos correctamente' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, data: null, message: 'Error al obtener los recibos' });
  }
}

async function obtener(req, res) {
  try {
    const recibo = await recibosService.obtener(req.params.id);
    if (!recibo) {
      return res.status(404).json({ success: false, data: null, message: 'Recibo no encontrado' });
    }
    res.status(200).json({ success: true, data: recibo, message: 'Recibo obtenido correctamente' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, data: null, message: 'Error al obtener el recibo' });
  }
}

async function crear(req, res) {
  try {
    const error = validarRecibo(req.body);
    if (error) {
      return res.status(400).json({ success: false, data: null, message: error });
    }

    const id = await recibosService.crear(limpiarDatos(req.body));
    res.status(201).json({ success: true, data: { id }, message: 'Recibo creado correctamente' });
  } catch (error) {
    // 1452: la propiedad indicada no existe
    if (error.errno === 1452) {
      return res.status(400).json({ success: false, data: null, message: 'La propiedad seleccionada no existe' });
    }
    console.error(error);
    res.status(500).json({ success: false, data: null, message: 'Error al crear el recibo' });
  }
}

async function actualizar(req, res) {
  try {
    const error = validarRecibo(req.body);
    if (error) {
      return res.status(400).json({ success: false, data: null, message: error });
    }

    const actualizado = await recibosService.actualizar(req.params.id, limpiarDatos(req.body));
    if (!actualizado) {
      return res.status(404).json({ success: false, data: null, message: 'Recibo no encontrado' });
    }
    res.status(200).json({ success: true, data: null, message: 'Recibo actualizado correctamente' });
  } catch (error) {
    if (error.errno === 1452) {
      return res.status(400).json({ success: false, data: null, message: 'La propiedad seleccionada no existe' });
    }
    console.error(error);
    res.status(500).json({ success: false, data: null, message: 'Error al actualizar el recibo' });
  }
}

async function eliminar(req, res) {
  try {
    const eliminado = await recibosService.eliminar(req.params.id);
    if (!eliminado) {
      return res.status(404).json({ success: false, data: null, message: 'Recibo no encontrado' });
    }
    res.status(200).json({ success: true, data: null, message: 'Recibo eliminado correctamente' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, data: null, message: 'Error al eliminar el recibo' });
  }
}

module.exports = { listar, obtener, crear, actualizar, eliminar };
