// Título de cada módulo con el botón para crear (solo si el rol lo permite)
import { Plus } from 'lucide-react';

function EncabezadoPagina({ titulo, descripcion, textoBoton, onNuevo, mostrarBoton }) {
  return (
    <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">{titulo}</h1>
        <p className="text-sm text-slate-500">{descripcion}</p>
      </div>
      {mostrarBoton && (
        <button type="button" onClick={onNuevo} className="btn-primario">
          <Plus className="h-4 w-4" /> {textoBoton}
        </button>
      )}
    </div>
  );
}

export default EncabezadoPagina;
