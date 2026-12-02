// Formulario de comunidad con los datos de su cuenta bancaria (sirve para crear y editar)
import { useState } from 'react';
import Campo from './Campo';

const VACIO = {
  nombre: '', calle: '', codigo_postal: '', poblacion: '', honorarios_anuales: '', id_abogado: '',
  id_banco: '', sucursal: '', digito_control: '', numero_cuenta: '', saldo: '',
};

// Las mismas reglas que valida el backend, para avisar antes de enviar
function validar(datos) {
  const errores = {};
  if (!datos.nombre.trim()) errores.nombre = 'El nombre es obligatorio';
  if (!datos.calle.trim()) errores.calle = 'La calle es obligatoria';
  if (!datos.codigo_postal.trim()) errores.codigo_postal = 'El código postal es obligatorio';
  if (!datos.poblacion.trim()) errores.poblacion = 'La población es obligatoria';
  if (datos.honorarios_anuales === '' || Number(datos.honorarios_anuales) < 0) {
    errores.honorarios_anuales = 'Debe ser un número mayor o igual a 0';
  }
  if (!datos.id_abogado) errores.id_abogado = 'Seleccione un abogado';
  if (!datos.id_banco) errores.id_banco = 'Seleccione un banco';
  if (!/^\d{4}$/.test(datos.sucursal)) errores.sucursal = 'Debe tener 4 dígitos';
  if (!/^\d{2}$/.test(datos.digito_control)) errores.digito_control = 'Debe tener 2 dígitos';
  if (!/^\d{10}$/.test(datos.numero_cuenta)) errores.numero_cuenta = 'Debe tener 10 dígitos';
  if (datos.saldo === '' || Number(datos.saldo) < 0) errores.saldo = 'Debe ser un número mayor o igual a 0';
  return errores;
}

function ComunidadForm({ inicial, catalogos, guardando, onGuardar, onCancelar }) {
  // Al editar se cargan los datos actuales; los valores null se cambian por '' para los inputs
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
      <fieldset className="grid gap-4 sm:grid-cols-2">
        <legend className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-500">Datos de la comunidad</legend>
        <Campo etiqueta="Nombre" error={errores.nombre} className="sm:col-span-2">
          <input name="nombre" value={datos.nombre} onChange={cambiar} className="input" maxLength={100} />
        </Campo>
        <Campo etiqueta="Calle" error={errores.calle} className="sm:col-span-2">
          <input name="calle" value={datos.calle} onChange={cambiar} className="input" maxLength={150} />
        </Campo>
        <Campo etiqueta="Código postal" error={errores.codigo_postal}>
          <input name="codigo_postal" value={datos.codigo_postal} onChange={cambiar} className="input" maxLength={10} />
        </Campo>
        <Campo etiqueta="Población" error={errores.poblacion}>
          <input name="poblacion" value={datos.poblacion} onChange={cambiar} className="input" maxLength={80} />
        </Campo>
        <Campo etiqueta="Honorarios anuales" error={errores.honorarios_anuales}>
          <input name="honorarios_anuales" type="number" min="0" step="0.01" value={datos.honorarios_anuales} onChange={cambiar} className="input" />
        </Campo>
        <Campo etiqueta="Abogado administrador" error={errores.id_abogado}>
          <select name="id_abogado" value={datos.id_abogado} onChange={cambiar} className="input">
            <option value="">Seleccione...</option>
            {catalogos.abogados.map((abogado) => (
              <option key={abogado.id} value={abogado.id}>{abogado.nombre}</option>
            ))}
          </select>
        </Campo>
      </fieldset>

      <fieldset className="grid gap-4 sm:grid-cols-2">
        <legend className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-500">Cuenta bancaria</legend>
        <Campo etiqueta="Banco" error={errores.id_banco}>
          <select name="id_banco" value={datos.id_banco} onChange={cambiar} className="input">
            <option value="">Seleccione...</option>
            {catalogos.bancos.map((banco) => (
              <option key={banco.id} value={banco.id}>{banco.nombre}</option>
            ))}
          </select>
        </Campo>
        <Campo etiqueta="Saldo" error={errores.saldo}>
          <input name="saldo" type="number" min="0" step="0.01" value={datos.saldo} onChange={cambiar} className="input" />
        </Campo>
        <Campo etiqueta="Sucursal (4 dígitos)" error={errores.sucursal}>
          <input name="sucursal" value={datos.sucursal} onChange={cambiar} className="input" maxLength={4} inputMode="numeric" />
        </Campo>
        <Campo etiqueta="Dígito de control (2 dígitos)" error={errores.digito_control}>
          <input name="digito_control" value={datos.digito_control} onChange={cambiar} className="input" maxLength={2} inputMode="numeric" />
        </Campo>
        <Campo etiqueta="Número de cuenta (10 dígitos)" error={errores.numero_cuenta} className="sm:col-span-2">
          <input name="numero_cuenta" value={datos.numero_cuenta} onChange={cambiar} className="input" maxLength={10} inputMode="numeric" />
        </Campo>
      </fieldset>

      <div className="flex justify-end gap-2 border-t border-slate-200 pt-4">
        <button type="button" onClick={onCancelar} className="btn-secundario">Cancelar</button>
        <button type="submit" className="btn-primario" disabled={guardando}>
          {guardando ? 'Guardando...' : 'Guardar'}
        </button>
      </div>
    </form>
  );
}

export default ComunidadForm;
