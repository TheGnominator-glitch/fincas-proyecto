// Página principal después del login: bienvenida, tarjetas de resumen y últimos recibos
import { useEffect, useState } from 'react';
import Swal from 'sweetalert2';
import { Building2, Home, Landmark, Receipt } from 'lucide-react';
import useAuth from '../hooks/useAuth';
import { obtenerEstadisticas } from '../services/estadisticasService';
import { obtenerMensajeError } from '../services/api';
import { formatearFecha, formatearMoneda, formatearUbicacion } from '../utils/formato';
import Avatar from '../components/Avatar';
import RoleBadge from '../components/RoleBadge';
import StatCard from '../components/StatCard';
import EstadoRecibo from '../components/EstadoRecibo';

// Qué puede hacer cada rol, para mostrarlo en la bienvenida
const PERMISOS = {
  admin: 'Tienes acceso completo, incluida la gestión de usuarios.',
  moderador: 'Puedes consultar, crear y editar registros.',
  usuario: 'Puedes consultar la información de todos los módulos.',
};

function Dashboard() {
  const { usuario } = useAuth();
  const [estadisticas, setEstadisticas] = useState(null);

  useEffect(() => {
    let cancelado = false;

    async function cargar() {
      try {
        const datos = await obtenerEstadisticas();
        if (!cancelado) setEstadisticas(datos);
      } catch (error) {
        if (!cancelado) Swal.fire('Error', obtenerMensajeError(error), 'error');
      }
    }

    cargar();
    return () => {
      cancelado = true;
    };
  }, []);

  return (
    <div className="space-y-6">
      <section className="flex items-center gap-4 rounded-lg bg-white p-5 shadow-sm ring-1 ring-slate-200">
        <Avatar imagen={usuario.imagen} nombre={usuario.usuario} tamano="lg" />
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-bold text-slate-800">Hola, {usuario.usuario}</h1>
            <RoleBadge rol={usuario.rol} />
          </div>
          <p className="text-sm text-slate-500">{PERMISOS[usuario.rol]}</p>
        </div>
      </section>

      {!estadisticas ? (
        <p className="text-slate-500">Cargando estadísticas...</p>
      ) : (
        <>
          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              titulo="Comunidades"
              valor={estadisticas.total_comunidades}
              detalle="Comunidades administradas por la firma"
              icono={Building2}
              color="bg-blue-100 text-blue-700"
            />
            <StatCard
              titulo="Propiedades"
              valor={estadisticas.total_propiedades}
              detalle={`De ${estadisticas.total_propietarios} propietarios`}
              icono={Home}
              color="bg-emerald-100 text-emerald-700"
            />
            <StatCard
              titulo="Recibos pendientes"
              valor={estadisticas.recibos_pendientes}
              detalle={`${formatearMoneda(estadisticas.importe_pendiente)} sin cobrar`}
              icono={Receipt}
              color="bg-amber-100 text-amber-700"
            />
            <StatCard
              titulo="Saldo en cuentas"
              valor={formatearMoneda(estadisticas.saldo_total)}
              detalle="Suma de las cuentas de todas las comunidades"
              icono={Landmark}
              color="bg-violet-100 text-violet-700"
            />
          </section>

          <section className="rounded-lg bg-white shadow-sm ring-1 ring-slate-200">
            <h2 className="border-b border-slate-200 px-5 py-4 font-semibold text-slate-800">Últimos recibos de cuota</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th className="px-5 py-3 font-medium">Número</th>
                    <th className="px-5 py-3 font-medium">Fecha</th>
                    <th className="px-5 py-3 font-medium">Comunidad</th>
                    <th className="px-5 py-3 font-medium">Propiedad</th>
                    <th className="px-5 py-3 font-medium">Importe</th>
                    <th className="px-5 py-3 font-medium">Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {estadisticas.ultimos_recibos.map((recibo) => (
                    <tr key={recibo.id_recibo}>
                      <td className="px-5 py-3 whitespace-nowrap font-medium text-slate-800">{recibo.numero_recibo}</td>
                      <td className="whitespace-nowrap px-5 py-3">{formatearFecha(recibo.fecha)}</td>
                      <td className="px-5 py-3">{recibo.comunidad}</td>
                      <td className="px-5 py-3">{formatearUbicacion(recibo)}</td>
                      <td className="px-5 py-3">{formatearMoneda(recibo.importe)}</td>
                      <td className="px-5 py-3">
                        <EstadoRecibo cobrado={recibo.cobrado} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
}

export default Dashboard;
