// Formulario de propietario (sirve para crear y editar)
import { useState } from 'react';
import Campo from './Campo';

const VACIO = { nombre: '', apellidos: '', direccion: '', telefono: '' };

function validar(datos) {
  const errores = {};
  if (!datos.nombre.trim()) errores.nombre = 'El nombre es obligatorio';
  if (!datos.apellidos.trim()) errores.apellidos = 'Los apellidos son obligatorios';
  if (!datos.direccion.trim()) errores.direccion = 'La dirección es obligatoria';
  if (!/^\d{7,15}$/.test(datos.telefono)) errores.telefono = 'Entre 7 y 15 dígitos, sin espacios';
  return errores;
}

function PropietarioForm({ inicial, guardando, onGuardar, onCancelar }) {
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
        <Campo etiqueta="Nombre" error={errores.nombre}>
          <input name="nombre" value={datos.nombre} onChange={cambiar} className="input" maxLength={60} />
        </Campo>
        <Campo etiqueta="Apellidos" error={errores.apellidos}>
          <input name="apellidos" value={datos.apellidos} onChange={cambiar} className="input" maxLength={80} />
        </Campo>
        <Campo etiqueta="Dirección" error={errores.direccion} className="sm:col-span-2">
          <input name="direccion" value={datos.direccion} onChange={cambiar} className="input" maxLength={150} />
        </Campo>
        <Campo etiqueta="Teléfono" error={errores.telefono}>
          <input name="telefono" value={datos.telefono} onChange={cambiar} className="input" maxLength={15} inputMode="numeric" />
        </Campo>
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

export default PropietarioForm;
