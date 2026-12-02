// Formulario de recibo de cuota (sirve para crear y editar)
import { useState } from 'react';
import Campo from './Campo';

const VACIO = { id_propiedad: '', numero_recibo: '', fecha: '', importe: '', cobrado: false };

function validar(datos) {
  const errores = {};
  if (!datos.id_propiedad) errores.id_propiedad = 'Seleccione una propiedad';
  if (!datos.numero_recibo.trim()) errores.numero_recibo = 'El número de recibo es obligatorio';
  if (!datos.fecha) errores.fecha = 'La fecha es obligatoria';
  if (datos.importe === '' || Number(datos.importe) <= 0) errores.importe = 'Debe ser un número mayor que 0';
  return errores;
}

// Agrupa las propiedades por comunidad para mostrarlas en el select con <optgroup>
function agruparPorComunidad(propiedades) {
  const grupos = {};
  propiedades.forEach((propiedad) => {
    if (!grupos[propiedad.comunidad]) grupos[propiedad.comunidad] = [];
    grupos[propiedad.comunidad].push(propiedad);
  });
  return grupos;
}

function ReciboForm({ inicial, catalogos, guardando, onGuardar, onCancelar }) {
  const [datos, setDatos] = useState(() =>
    inicial
      ? {
          id_propiedad: inicial.id_propiedad,
          numero_recibo: inicial.numero_recibo,
          fecha: inicial.fecha,
          importe: inicial.importe,
          // En la base de datos es 1 o 0; el checkbox necesita true o false
          cobrado: Boolean(inicial.cobrado),
        }
      : VACIO
  );
  const [errores, setErrores] = useState({});

  function cambiar(evento) {
    const { name, value, type, checked } = evento.target;
    setDatos({ ...datos, [name]: type === 'checkbox' ? checked : value });
  }

  function enviar(evento) {
    evento.preventDefault();
    const nuevosErrores = validar(datos);
    setErrores(nuevosErrores);
    if (Object.keys(nuevosErrores).length === 0) {
      onGuardar(datos);
    }
  }

  const grupos = agruparPorComunidad(catalogos.propiedades);

  return (
    <form onSubmit={enviar} noValidate className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <Campo etiqueta="Propiedad" error={errores.id_propiedad} className="sm:col-span-2">
          <select name="id_propiedad" value={datos.id_propiedad} onChange={cambiar} className="input">
            <option value="">Seleccione...</option>
            {Object.keys(grupos).map((comunidad) => (
              <optgroup key={comunidad} label={comunidad}>
                {grupos[comunidad].map((propiedad) => (
                  <option key={propiedad.id} value={propiedad.id}>{propiedad.nombre}</option>
                ))}
              </optgroup>
            ))}
          </select>
        </Campo>
        <Campo etiqueta="Número de recibo" error={errores.numero_recibo}>
          <input name="numero_recibo" value={datos.numero_recibo} onChange={cambiar} className="input" maxLength={20} />
        </Campo>
        <Campo etiqueta="Fecha" error={errores.fecha}>
          <input name="fecha" type="date" value={datos.fecha} onChange={cambiar} className="input" />
        </Campo>
        <Campo etiqueta="Importe" error={errores.importe}>
          <input name="importe" type="number" min="0" step="0.01" value={datos.importe} onChange={cambiar} className="input" />
        </Campo>
        <div className="flex items-end pb-2">
          <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
            <input name="cobrado" type="checkbox" checked={datos.cobrado} onChange={cambiar} className="h-4 w-4 rounded border-slate-300" />
            El recibo ya fue cobrado
          </label>
        </div>
      </div>

      <div className="flex justify-end gap-2 border-t border-slate-200 pt-4">
        <button type="button" onClick={onCancelar} className="btn-secundario">Cancelar</button>
        <button type="submit" className="btn-primario" disabled={guardando}>
          {guardando ? 'Guardando...' : 'Guardar'}
        </button>
      </div>
    </form>
  );
}

export default ReciboForm;
