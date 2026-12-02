// Botones de editar y eliminar de cada fila. Solo se muestran los que el rol permite.
import { Pencil, Trash2 } from 'lucide-react';

function AccionesFila({ puedeEditar, puedeEliminar, onEditar, onEliminar, bloquearEliminar = false }) {
  return (
    <div className="flex justify-end gap-1">
      {puedeEditar && (
        <button type="button" onClick={onEditar} className="rounded p-1.5 text-blue-600 hover:bg-blue-50" title="Editar">
          <Pencil className="h-4 w-4" />
        </button>
      )}
      {puedeEliminar && (
        <button
          type="button"
          onClick={onEliminar}
          disabled={bloquearEliminar}
          className="rounded p-1.5 text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-30"
          title="Eliminar"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}

export default AccionesFila;
