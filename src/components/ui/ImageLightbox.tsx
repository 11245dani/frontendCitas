import { useEffect, useState, type MouseEvent, type WheelEvent } from 'react';
import { createPortal } from 'react-dom';
import { FiX, FiChevronLeft, FiChevronRight } from 'react-icons/fi';

const MIN_SCALE = 1;
const MAX_SCALE = 4;
const CLICK_ZOOM_SCALE = 2.5;

interface LightboxImage {
  id: number | string;
  src: string;
  alt: string;
}

export function ImageLightbox({
  images,
  index,
  onIndexChange,
  onClose,
}: {
  images: LightboxImage[];
  index: number;
  onIndexChange: (i: number) => void;
  onClose: () => void;
}) {
  const [scale, setScale] = useState(1);
  const [origin, setOrigin] = useState('center center');
  const count = images.length;
  const current = images[index];

  // Cada vez que cambia la imagen visible, vuelve a tamaño normal
  useEffect(() => {
    setScale(1);
  }, [index]);

  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') goTo(index - 1);
      if (e.key === 'ArrowRight') goTo(index + 1);
    }
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [index]);

  useEffect(() => {
    const original = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = original;
    };
  }, []);

  if (!current) return null;

  function goTo(i: number) {
    onIndexChange(((i % count) + count) % count);
  }

  function updateOrigin(clientX: number, clientY: number, target: HTMLElement) {
    const rect = target.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * 100;
    const y = ((clientY - rect.top) / rect.height) * 100;
    setOrigin(`${x}% ${y}%`);
  }

  function handleImageClick(e: MouseEvent<HTMLImageElement>) {
    e.stopPropagation();
    updateOrigin(e.clientX, e.clientY, e.currentTarget);
    setScale((s) => (s > 1 ? 1 : CLICK_ZOOM_SCALE));
  }

  function handleWheel(e: WheelEvent<HTMLImageElement>) {
    e.stopPropagation();
    updateOrigin(e.clientX, e.clientY, e.currentTarget);
    setScale((s) => Math.min(MAX_SCALE, Math.max(MIN_SCALE, s - e.deltaY * 0.0015)));
  }

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/90 backdrop-blur-sm" onClick={onClose}>
      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); onClose(); }}
        aria-label="Cerrar"
        className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-ink/40 text-cream hover:bg-ink/60 transition"
      >
        <FiX size={18} />
      </button>

      {count > 1 && (
        <>
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); goTo(index - 1); }}
            aria-label="Imagen anterior"
            className="absolute left-3 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-ink/40 text-cream hover:bg-ink/60 transition"
          >
            <FiChevronLeft size={20} />
          </button>
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); goTo(index + 1); }}
            aria-label="Siguiente imagen"
            className="absolute right-3 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-ink/40 text-cream hover:bg-ink/60 transition"
          >
            <FiChevronRight size={20} />
          </button>
        </>
      )}

      <div className="relative max-h-[90vh] max-w-[90vw] overflow-hidden rounded-lg" onClick={(e) => e.stopPropagation()}>
        <img
          src={current.src}
          alt={current.alt}
          onClick={handleImageClick}
          onWheel={handleWheel}
          draggable={false}
          className={`block max-h-[90vh] max-w-[90vw] select-none object-contain transition-transform duration-200 ease-out ${scale > 1 ? 'cursor-zoom-out' : 'cursor-zoom-in'}`}
          style={{ transform: `scale(${scale})`, transformOrigin: origin }}
        />
      </div>

      {count > 1 && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-xs font-mono text-cream/70">
          {index + 1} / {count}
        </div>
      )}
    </div>,
    document.body,
  );
}