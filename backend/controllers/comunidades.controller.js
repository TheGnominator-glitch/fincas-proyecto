// Controlador de comunidades
const comunidadesService = require('../services/comunidades.service');

function esTextoValido(valor, maximo) {
  return typeof valor === 'string' && valor.trim().length > 0 && valor.trim().length <= maximo;
}

function esNumeroValido(valor, minimo) {
  return valor !== '' && valor !== null && valor !== undefined && !isNaN(Number(valor)) && Number(valor) >= minimo;
}

function esIdValido(valor) {
  return Number.isInteger(Number(valor)) && Number(valor) > 0;
}

// Valida los datos de la comunidad y de su cuenta bancaria (vienen en el mismo objeto)
function validarComunidad(datos) {
  if (!esTextoValido(datos.nombre, 100)) return 'El nombre es obligatorio (máximo 100 caracteres)';
  if (!esTextoValido(datos.calle, 150)) return 'La calle es obligatoria (máximo 150 caracteres)';
  if (!esTextoValido(datos.codigo_postal, 10)) return 'El código postal es obligatorio (máximo 10 caracteres)';
  if (!esTextoValido(datos.poblacion, 80)) return 'La población es obligatoria (máximo 80 caracteres)';
  if (!esNumeroValido(datos.honorarios_anuales, 0)) return 'Los honorarios deben ser un número mayor o igual a 0';
  if (!esIdValido(datos.id_abogado)) return 'Debe seleccionar un abogado';
  if (!esIdValido(datos.id_banco)) return 'Debe seleccionar un banco';
  if (!/^\d{4}$/.test(datos.sucursal)) return 'La sucursal debe tener 4 dígitos';
  if (!/^\d{2}$/.test(datos.digito_control)) return 'El dígito de control debe tener 2 dígitos';
  if (!/^\d{10}$/.test(datos.numero_cuenta)) return 'El número de cuenta debe tener 10 dígitos';
  if (!esNumeroValido(datos.saldo, 0)) return 'El saldo debe ser un número mayor o igual a 0';
  return null;
}

// Separa los datos recibidos en comunidad y cuenta
function separarDatos(datos) {
  const comunidad = {
    nombre: datos.nombre.trim(),
    calle: datos.calle.trim(),
    codigo_postal: datos.codigo_postal.trim(),
    poblacion: datos.poblacion.trim(),
    honorarios_anuales: Number(datos.honorarios_anuales),
    id_abogado: Number(datos.id_abogado),
  };
  const cuenta = {
    id_banco: Number(datos.id_banco),
    sucursal: datos.sucursal,
    digito_control: datos.digito_control,
    numero_cuenta: datos.numero_cuenta,
    saldo: Number(datos.saldo),
  };
  return { comunidad, cuenta };
}

// Responde 409 cuando MySQL rechaza la operación por datos repetidos o relacionados
function responderErrorMySQL(res, error) {
  if (error.errno === 1062) {
    return res.status(409).json({ success: false, data: null, message: 'Ya existe una cuenta con ese código en ese banco' });
  }
  if (error.errno === 1452) {
    return res.status(400).json({ success: false, data: null, message: 'El abogado o el banco seleccionado no existe' });
  }
  return null;
}

async function listar(req, res) {
  try {
    const pagina = Math.max(parseInt(req.query.pagina) || 1, 1);
    const limite = Math.min(Math.max(parseInt(req.query.limite) || 10, 1), 50);
    const filtros = {
      busqueda: req.query.busqueda ? req.query.busqueda.trim() : '',
      idAbogado: parseInt(req.query.idAbogado) || null,
    };

    const resultado = await comunidadesService.listar(filtros, pagina, limite);
    res.status(200).json({ success: true, data: resultado, message: 'Comunidades obtenidas correctamente' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, data: null, message: 'Error al obtener las comunidades' });
  }
}

async function obtener(req, res) {
  try {
    const comunidad = await comunidadesService.obtener(req.params.id);
    if (!comunidad) {
      return res.status(404).json({ success: false, data: null, message: 'Comunidad no encontrada' });
    }
    res.status(200).json({ success: true, data: comunidad, message: 'Comunidad obtenida correctamente' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, data: null, message: 'Error al obtener la comunidad' });
  }
}

async function crear(req, res) {
  try {
    const error = validarComunidad(req.body);
    if (error) {
      return res.status(400).json({ success: false, data: null, message: error });
    }

    const { comunidad, cuenta } = separarDatos(req.body);
    const id = await comunidadesService.crear(comunidad, cuenta);
    res.status(201).json({ success: true, data: { id }, message: 'Comunidad creada correctamente' });
  } catch (error) {
    if (responderErrorMySQL(res, error)) return;
    console.error(error);
    res.status(500).json({ success: false, data: null, message: 'Error al crear la comunidad' });
  }
}

async function actualizar(req, res) {
  try {
    const error = validarComunidad(req.body);
    if (error) {
      return res.status(400).json({ success: false, data: null, message: error });
    }

    const { comunidad, cuenta } = separarDatos(req.body);
    const actualizado = await comunidadesService.actualizar(req.params.id, comunidad, cuenta);
    if (!actualizado) {
      return res.status(404).json({ success: false, data: null, message: 'Comunidad no encontrada' });
    }
    res.status(200).json({ success: true, data: null, message: 'Comunidad actualizada correctamente' });
  } catch (error) {
    if (responderErrorMySQL(res, error)) return;
    console.error(error);
    res.status(500).json({ success: false, data: null, message: 'Error al actualizar la comunidad' });
  }
}

async function eliminar(req, res) {
  try {
    const eliminado = await comunidadesService.eliminar(req.params.id);
    if (!eliminado) {
      return res.status(404).json({ success: false, data: null, message: 'Comunidad no encontrada' });
    }
    res.status(200).json({ success: true, data: null, message: 'Comunidad eliminada correctamente' });
  } catch (error) {
    // 1451: la comunidad tiene filas relacionadas que impiden borrarla
    if (error.errno === 1451) {
      return res.status(409).json({
        success: false,
        data: null,
        message: 'No se puede eliminar: la comunidad tiene propiedades o recibos de gasto registrados',
      });
    }
    console.error(error);
    res.status(500).json({ success: false, data: null, message: 'Error al eliminar la comunidad' });
  }
}

module.exports = { listar, obtener, crear, actualizar, eliminar };
