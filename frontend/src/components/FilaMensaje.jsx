// Fila que ocupa toda la tabla para mostrar "Cargando..." o "No hay registros"
function FilaMensaje({ columnas, texto }) {
  return (
    <tr>
      <td colSpan={columnas} className="px-4 py-8 text-center text-slate-500">
        {texto}
      </td>
    </tr>
  );
}

export default FilaMensaje;
