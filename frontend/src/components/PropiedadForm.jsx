// Formulario de propiedad. Los últimos campos cambian según el tipo elegido.
import { useState } from 'react';
import Campo from './Campo';

const VACIO = {
  id_comunidad: '', id_propietario: '', portal: '', planta: '', letra: '', porcentaje_participacion: '',
  cuenta_domiciliacion: '', tipo: 'vivienda', cargo: 'ninguno',
  num_habitaciones: '', tipo_comercio: '', horario: '', actividad: '',
};

function validar(datos) {
  const errores = {};
  if (!datos.id_comunidad) errores.id_comunidad = 'Seleccione una comunidad';
  if (!datos.id_propietario) errores.id_propietario = 'Seleccione un propietario';
  if (!datos.portal.trim()) errores.portal = 'Obligatorio';
  if (!datos.planta.trim()) errores.planta = 'Obligatorio';
  if (!datos.letra.trim()) errores.letra = 'Obligatorio';
  const porcentaje = Number(datos.porcentaje_participacion);
  if (datos.porcentaje_participacion === '' || porcentaje < 0 || porcentaje > 100) {
    errores.porcentaje_participacion = 'Debe estar entre 0 y 100';
  }
  if (!datos.cuenta_domiciliacion.trim()) errores.cuenta_domiciliacion = 'La cuenta de domiciliación es obligatoria';

  // Validaciones según el tipo
  if (datos.tipo === 'vivienda') {
    const habitaciones = Number(datos.num_habitaciones);
    if (!Number.isInteger(habitaciones) || habitaciones < 1 || habitaciones > 20) {
      errores.num_habitaciones = 'Un número entero entre 1 y 20';
    }
  }
  if (datos.tipo === 'local' && !datos.tipo_comercio.trim()) errores.tipo_comercio = 'El tipo de comercio es obligatorio';
  if (datos.tipo === 'oficina' && !datos.actividad.trim()) errores.actividad = 'La actividad es obligatoria';
  return errores;
}

function PropiedadForm({ inicial, catalogos, guardando, onGuardar, onCancelar }) {
  const [datos, setDatos] = useState(() =>
    inicial ? Object.fromEntries(Object.keys(VACIO).map((campo) => [campo, inicial[campo] ?? ''])) : VACIO
  );
  const [errores, setErrores] = useState({});

  function cambiar(evento) {
    setDatos({ ...datos, [evento.target.name]: evento.target.value });
  }

  function enviar(evento) {
    evento.preventDefault();
    const nuevosErrores = validar(datos);
    setErrores(nuevosErrores);
    if (Object.keys(nuevosErrores).length === 0) {
      onGuardar(datos);
    }
  }

  return (
    <form onSubmit={enviar} noValidate className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <Campo etiqueta="Comunidad" error={errores.id_comunidad}>
          <select name="id_comunidad" value={datos.id_comunidad} onChange={cambiar} className="input">
            <option value="">Seleccione...</option>
            {catalogos.comunidades.map((comunidad) => (
              <option key={comunidad.id} value={comunidad.id}>{comunidad.nombre}</option>
            ))}
          </select>
        </Campo>
        <Campo etiqueta="Propietario" error={errores.id_propietario}>
          <select name="id_propietario" value={datos.id_propietario} onChange={cambiar} className="input">
            <option value="">Seleccione...</option>
            {catalogos.propietarios.map((propietario) => (
              <option key={propietario.id} value={propietario.id}>{propietario.nombre}</option>
            ))}
          </select>
        </Campo>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <Campo etiqueta="Portal" error={errores.portal}>
          <input name="portal" value={datos.portal} onChange={cambiar} className="input" maxLength={5} />
        </Campo>
        <Campo etiqueta="Planta" error={errores.planta}>
          <input name="planta" value={datos.planta} onChange={cambiar} className="input" maxLength={5} />
        </Campo>
        <Campo etiqueta="Letra" error={errores.letra}>
          <input name="letra" value={datos.letra} onChange={cambiar} className="input" maxLength={2} />
        </Campo>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Campo etiqueta="% de participación en gastos" error={errores.porcentaje_participacion}>
          <input name="porcentaje_participacion" type="number" min="0" max="100" step="0.01" value={datos.porcentaje_participacion} onChange={cambiar} className="input" />
        </Campo>
        <Campo etiqueta="Cuenta de domiciliación" error={errores.cuenta_domiciliacion}>
          <input name="cuenta_domiciliacion" value={datos.cuenta_domiciliacion} onChange={cambiar} className="input" maxLength={30} />
        </Campo>
        <Campo etiqueta="Cargo en la comunidad">
          <select name="cargo" value={datos.cargo} onChange={cambiar} className="input">
            <option value="ninguno">Ninguno</option>
            <option value="presidente">Presidente</option>
            <option value="vocal">Vocal</option>
          </select>
        </Campo>
        <Campo etiqueta="Tipo de propiedad">
          <select name="tipo" value={datos.tipo} onChange={cambiar} className="input">
            <option value="vivienda">Vivienda particular</option>
            <option value="local">Local comercial</option>
            <option value="oficina">Oficina</option>
          </select>
        </Campo>
      </div>

      {/* Campos propios del tipo elegido */}
      <div className="grid gap-4 rounded-md bg-slate-50 p-4 sm:grid-cols-2">
        {datos.tipo === 'vivienda' && (
          <Campo etiqueta="Número de habitaciones" error={errores.num_habitaciones}>
            <input name="num_habitaciones" type="number" min="1" max="20" value={datos.num_habitaciones} onChange={cambiar} className="input" />
          </Campo>
        )}
        {datos.tipo === 'local' && (
          <>
            <Campo etiqueta="Tipo de comercio" error={errores.tipo_comercio}>
              <input name="tipo_comercio" value={datos.tipo_comercio} onChange={cambiar} className="input" maxLength={80} />
            </Campo>
            <Campo etiqueta="Horario (vacío si no está en uso)">
              <input name="horario" value={datos.horario} onChange={cambiar} className="input" maxLength={50} placeholder="Ej: Lunes a sábado 8:00 a 18:00" />
            </Campo>
          </>
        )}
        {datos.tipo === 'oficina' && (
          <Campo etiqueta="Actividad" error={errores.actividad} className="sm:col-span-2">
            <input name="actividad" value={datos.actividad} onChange={cambiar} className="input" maxLength={100} />
          </Campo>
        )}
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

export default PropiedadForm;
