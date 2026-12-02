// Etiqueta verde (cobrado) o ámbar (pendiente) para un recibo
function EstadoRecibo({ cobrado }) {
  if (cobrado) {
    return <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">Cobrado</span>;
  }
  return <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">Pendiente</span>;
}

export default EstadoRecibo;
