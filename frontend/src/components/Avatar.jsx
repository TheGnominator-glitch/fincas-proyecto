// Foto de perfil. Si no hay URL o la imagen no carga, muestra un ícono por defecto.
import { useState } from 'react';
import { UserRound } from 'lucide-react';

const TAMANOS = {
  sm: 'h-8 w-8',
  md: 'h-10 w-10',
  lg: 'h-16 w-16',
};

function AvatarPorDefecto({ tamano }) {
  return (
    <div className={`${TAMANOS[tamano]} flex shrink-0 items-center justify-center rounded-full bg-slate-200 text-slate-500`}>
      <UserRound className="h-1/2 w-1/2" />
    </div>
  );
}

function ImagenAvatar({ imagen, nombre, tamano }) {
  const [fallo, setFallo] = useState(false);

  if (fallo) {
    return <AvatarPorDefecto tamano={tamano} />;
  }
  return (
    <img
      src={imagen}
      alt={`Foto de ${nombre}`}
      onError={() => setFallo(true)}
      className={`${TAMANOS[tamano]} shrink-0 rounded-full object-cover ring-2 ring-white`}
    />
  );
}

function Avatar({ imagen, nombre = 'usuario', tamano = 'md' }) {
  if (!imagen) {
    return <AvatarPorDefecto tamano={tamano} />;
  }
  // La key hace que, si cambia la URL, se intente cargar la nueva imagen desde cero
  return <ImagenAvatar key={imagen} imagen={imagen} nombre={nombre} tamano={tamano} />;
}

export default Avatar;
