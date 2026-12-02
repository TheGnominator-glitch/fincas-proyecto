// Etiqueta de color según el rol del usuario
const ESTILOS = {
  admin: 'bg-red-100 text-red-700',
  moderador: 'bg-amber-100 text-amber-800',
  usuario: 'bg-blue-100 text-blue-700',
};

const NOMBRES = {
  admin: 'Administrador',
  moderador: 'Moderador',
  usuario: 'Usuario',
};

function RoleBadge({ rol }) {
  return (
    <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${ESTILOS[rol] || ESTILOS.usuario}`}>
      {NOMBRES[rol] || rol}
    </span>
  );
}

export default RoleBadge;
