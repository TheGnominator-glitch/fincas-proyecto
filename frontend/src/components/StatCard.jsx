// Tarjeta de resumen del dashboard
function StatCard({ titulo, valor, detalle, icono: Icono, color }) {
  return (
    <div className="rounded-lg bg-white p-5 shadow-sm ring-1 ring-slate-200">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-500">{titulo}</p>
          <p className="mt-1 text-2xl font-bold text-slate-800">{valor}</p>
        </div>
        <div className={`rounded-lg p-2.5 ${color}`}>
          <Icono className="h-5 w-5" />
        </div>
      </div>
      {detalle && <p className="mt-3 text-sm text-slate-500">{detalle}</p>}
    </div>
  );
}

export default StatCard;
