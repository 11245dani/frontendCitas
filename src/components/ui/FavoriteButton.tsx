import { FiHeart } from 'react-icons/fi';
import { useFavorites } from '../../context/FavoritesContext';
import type { FavoriteType } from '../../types';

export function FavoriteButton({ type, id, size = 16, className = '', overlay = false }: {
  type: FavoriteType;
  id: number;
  size?: number;
  className?: string;
  /** Actívalo cuando el botón va sobre una foto u otro fondo no controlado, para que siga siendo legible */
  overlay?: boolean;
}) {
  const { isFavorited, toggleFavorite } = useFavorites();
  const favorited = isFavorited(type, id);

  const toneClasses = overlay
    ? `bg-ink/40 backdrop-blur-[2px] ${favorited ? 'text-red-400' : 'text-cream/90 hover:text-red-300'}`
    : `${favorited ? 'text-red-500 hover:text-red-600' : 'text-ink/30 hover:text-red-400'}`;

  return (
    <button
      type="button"
      onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggleFavorite(type, id); }}
      aria-label={favorited ? 'Quitar de favoritos' : 'Agregar a favoritos'}
      className={`flex items-center justify-center rounded-full p-1.5 transition ${toneClasses} ${className}`}
    >
      <FiHeart size={size} className={favorited ? 'fill-current' : ''} />
    </button>
  );
}