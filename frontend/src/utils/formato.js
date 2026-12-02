// Funciones para mostrar datos con formato colombiano

// 1500000 -> "$ 1.500.000" y 1500000.5 -> "$ 1.500.000,50"
export function formatearMoneda(valor) {
  const numero = Number(valor) || 0;
  // Solo se muestran decimales cuando el valor los tiene
  const decimales = Number.isInteger(numero) ? 0 : 2;
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    minimumFractionDigits: decimales,
    maximumFractionDigits: decimales,
  }).format(numero);
}

// "2026-10-05" o "2026-10-05 14:30:00" -> "05/10/2026"
// Se corta el texto en vez de usar new Date() para que la zona horaria no cambie el día
export function formatearFecha(texto) {
  if (!texto) return '';
  const [anio, mes, dia] = texto.slice(0, 10).split('-');
  return `${dia}/${mes}/${anio}`;
}

// Portal, planta y letra en una sola línea
export function formatearUbicacion({ portal, planta, letra }) {
  return `Portal ${portal} · Planta ${planta} · ${letra}`;
}
