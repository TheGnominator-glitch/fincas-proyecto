// Controles de página debajo de cada tabla
import { ChevronLeft, ChevronRight } from 'lucide-react';

function Paginacion({ pagina, totalPaginas, total, limite, onCambiar }) {
  if (total === 0) return null;

  const desde = (pagina - 1) * limite + 1;
  const hasta = Math.min(pagina * limite, total);

  return (
    <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-200 px-4 py-3 text-sm text-slate-600 sm:flex-row">
      <p>
        Mostrando {desde} a {hasta} de {total} registros
      </p>
      <div className="flex items-center gap-2">
        <button
          type="button"
          className="btn-secundario px-3 py-1.5"
          onClick={() => onCambiar(pagina - 1)}
          disabled={pagina <= 1}
        >
          <ChevronLeft className="h-4 w-4" /> Anterior
        </button>
        <span>
          Página {pagina} de {totalPaginas}
        </span>
        <button
          type="button"
          className="btn-secundario px-3 py-1.5"
          onClick={() => onCambiar(pagina + 1)}
          disabled={pagina >= totalPaginas}
        >
          Siguiente <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

export default Paginacion;
