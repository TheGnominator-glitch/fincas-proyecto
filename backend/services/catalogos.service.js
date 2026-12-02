// Junta todas las listas de los selects en una sola respuesta
const catalogosModel = require('../models/catalogos.model');

async function obtenerTodos() {
  // Las cinco consultas se lanzan a la vez y se espera a que terminen todas
  const [abogados, bancos, comunidades, propietarios, propiedades] = await Promise.all([
    catalogosModel.listarAbogados(),
    catalogosModel.listarBancos(),
    catalogosModel.listarComunidades(),
    catalogosModel.listarPropietarios(),
    catalogosModel.listarPropiedades(),
  ]);
  return { abogados, bancos, comunidades, propietarios, propiedades };
}

module.exports = { obtenerTodos };
