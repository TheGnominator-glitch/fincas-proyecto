// Formulario de usuario para el admin (sirve para crear y editar)
import { useState } from 'react';
import Campo from './Campo';
import Avatar from './Avatar';

// esPropio: el admin se está editando a sí mismo, así que no puede cambiar su rol
function UsuarioForm({ inicial, esPropio, guardando, onGuardar, onCancelar }) {
  const esNuevo = !inicial;
  const [datos, setDatos] = useState({
    usuario: inicial ? inicial.usuario : '',
    password: '',
    imagen: inicial?.imagen ?? '',
    rol: inicial ? inicial.rol : 'usuario',
  });
  const [errores, setErrores] = useState({});

  function validar() {
    const nuevos = {};
    if (datos.usuario.trim().length < 3 || datos.usuario.trim().length > 50) {
      nuevos.usuario = 'Entre 3 y 50 caracteres';
    }
    // Al crear la contraseña es obligatoria; al editar solo se valida si se escribió una
    if ((esNuevo || datos.password) && datos.password.length < 6) {
      nuevos.password = 'Al menos 6 caracteres';
    }
    if (datos.imagen && !/^https?:\/\//.test(datos.imagen.trim())) {
      nuevos.imagen = 'La URL debe empezar por http:// o https://';
    }
    return nuevos;
  }

  function cambiar(evento) {
    setDatos({ ...datos, [evento.target.name]: evento.target.value });
  }

  function enviar(evento) {
    evento.preventDefault();
    const nuevosErrores = validar();
    setErrores(nuevosErrores);
    if (Object.keys(nuevosErrores).length === 0) {
      onGuardar({ ...datos, usuario: datos.usuario.trim(), imagen: datos.imagen.trim() || null });
    }
  }

  return (
    <form onSubmit={enviar} noValidate className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <Campo etiqueta="Usuario" error={errores.usuario}>
          <input name="usuario" value={datos.usuario} onChange={cambiar} className="input" maxLength={50} autoComplete="off" />
        </Campo>
        <Campo etiqueta={esNuevo ? 'Contraseña' : 'Nueva contraseña'} error={errores.password}>
          <input
            name="password"
            type="password"
            value={datos.password}
            onChange={cambiar}
            className="input"
            autoComplete="new-password"
            placeholder={esNuevo ? '' : 'Déjala vacía para no cambiarla'}
          />
        </Campo>
        <Campo etiqueta="URL de la foto de perfil (opcional)" error={errores.imagen} className="sm:col-span-2">
          <div className="flex items-center gap-3">
            <Avatar imagen={datos.imagen.trim()} nombre={datos.usuario} />
            <input name="imagen" value={datos.imagen} onChange={cambiar} className="input" placeholder="https://..." />
          </div>
        </Campo>
        <Campo etiqueta="Rol">
          <select name="rol" value={datos.rol} onChange={cambiar} className="input" disabled={esPropio}>
            <option value="usuario">Usuario (solo lectura)</option>
            <option value="moderador">Moderador (crea y edita)</option>
            <option value="admin">Administrador (acceso completo)</option>
          </select>
          {esPropio && <span className="mt-1 block text-xs text-slate-500">No puedes cambiar tu propio rol.</span>}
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

export default UsuarioForm;
