import { FiTrash2 } from 'react-icons/fi';
import { ServiceImageCarousel } from '../services/ServiceImageCarousel';
import type { Gallery } from '../../types';

export function GalleryCard({ gallery, index, onSelect, onDelete }: {
  gallery: Gallery;
  index: number;
  onSelect: () => void;
  onDelete: () => void;
}) {
  const count = gallery.images?.length ?? 0;
  const accent = gallery.accent_color ?? '#14161A';

  return (
    <div
      className="relative rounded-xl bg-white overflow-hidden transition-transform duration-300 animate-fade-in-up hover:-translate-y-1"
      style={{
        animationDelay: `${index * 60}ms`,
        border: `2px solid ${accent}`,
        boxShadow: `0 4px 14px -4px ${accent}55`,
      }}
      onMouseEnter={(e) => { e.currentTarget.style.boxShadow = `0 10px 24px -6px ${accent}88`; }}
      onMouseLeave={(e) => { e.currentTarget.style.boxShadow = `0 4px 14px -4px ${accent}55`; }}
    >
      <button onClick={onSelect} className="w-full text-left">
        <ServiceImageCarousel images={gallery.images ?? []} alt={gallery.name} />
        <div className="p-4" style={{ backgroundColor: `${accent}14` }}>
          <div className="flex items-center gap-2 mb-0.5">
            <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ backgroundColor: accent }} />
            <p className="font-display text-sm text-ink truncate">{gallery.name}</p>
          </div>
          <p className="text-xs text-ink/40 font-body">{count} foto{count === 1 ? '' : 's'}</p>
        </div>
      </button>
      <button
        onClick={(e) => { e.stopPropagation(); onDelete(); }}
        className="absolute top-2 right-2 z-10 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 backdrop-blur-sm text-ink/40 hover:text-red-500 shadow-sm transition"
        aria-label="Eliminar álbum"
      >
        <FiTrash2 size={13} />
      </button>
    </div>
  );
}