import { useEffect, useState, type MouseEvent, type TouchEvent } from 'react';
import { FiChevronLeft, FiChevronRight, FiImage, FiZoomIn } from 'react-icons/fi';
import { storageUrl } from '../../lib/storage';
import { ImageLightbox } from '../ui/ImageLightbox';
import type { ServiceImage } from '../../types';

const AUTO_ADVANCE_MS = 3500;
const SWIPE_THRESHOLD = 50;

export function ServiceImageCarousel({ images, alt }: { images: ServiceImage[]; alt: string }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [touchStart, setTouchStart] = useState<{ x: number; y: number } | null>(null);
  const [dragOffset, setDragOffset] = useState(0);
  const count = images.length;

  useEffect(() => {
    setIndex(0);
  }, [images]);

  useEffect(() => {
    if (count <= 1 || paused || lightboxOpen) return;
    const timer = setInterval(() => {
      setIndex((i) => (i + 1) % count);
    }, AUTO_ADVANCE_MS);
    return () => clearInterval(timer);
  }, [count, paused, lightboxOpen]);

  if (count === 0) {
    return (
      <div className="aspect-[4/3] bg-ink/5 flex items-center justify-center">
        <FiImage size={28} className="text-ink/15" />
      </div>
    );
  }

  function goTo(i: number) {
    setIndex(((i % count) + count) % count);
  }

  function goPrev(e: MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    goTo(index - 1);
  }

  function goNext(e: MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    goTo(index + 1);
  }

  function openLightbox() {
    setPaused(true);
    setLightboxOpen(true);
  }

  function closeLightbox() {
    setLightboxOpen(false);
    setPaused(false);
  }

  function handleTouchStart(e: TouchEvent<HTMLDivElement>) {
    const touch = e.touches[0];
    setTouchStart({ x: touch.clientX, y: touch.clientY });
    setDragOffset(0);
    setPaused(true);
  }

  function handleTouchMove(e: TouchEvent<HTMLDivElement>) {
    if (!touchStart) return;
    const touch = e.touches[0];
    setDragOffset(touch.clientX - touchStart.x);
  }

  function handleTouchEnd() {
    if (touchStart && count > 1) {
      if (dragOffset > SWIPE_THRESHOLD) goTo(index - 1);
      else if (dragOffset < -SWIPE_THRESHOLD) goTo(index + 1);
    }
    setTouchStart(null);
    setDragOffset(0);
    if (!lightboxOpen) setPaused(false);
  }

  return (
    <>
      <div
        className="relative aspect-[4/3] bg-ink/5 overflow-hidden group/carousel"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => !lightboxOpen && setPaused(false)}
      >
        <div
          className={`flex h-full touch-pan-y ${touchStart ? '' : 'transition-transform duration-500 ease-out'}`}
          style={{ transform: `translateX(calc(-${index * 100}% + ${dragOffset}px))` }}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          {images.map((img) => (
            <img
              key={img.id}
              src={storageUrl(img.path) ?? ''}
              alt={alt}
              onClick={openLightbox}
              draggable={false}
              className="h-full w-full shrink-0 object-cover cursor-zoom-in select-none"
            />
          ))}
        </div>

        <div className="pointer-events-none absolute right-1.5 bottom-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-ink/50 text-cream opacity-100 md:opacity-0 md:group-hover/carousel:opacity-100 transition">
          <FiZoomIn size={12} />
        </div>

        {count > 1 && (
          <>
            <button
              type="button"
              onClick={goPrev}
              aria-label="Imagen anterior"
              className="absolute left-1.5 top-1/2 -translate-y-1/2 flex h-8 w-8 md:h-6 md:w-6 items-center justify-center rounded-full bg-ink/50 text-cream opacity-100 md:opacity-0 md:group-hover/carousel:opacity-100 transition hover:bg-ink/70"
            >
              <FiChevronLeft size={14} />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Siguiente imagen"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 flex h-8 w-8 md:h-6 md:w-6 items-center justify-center rounded-full bg-ink/50 text-cream opacity-100 md:opacity-0 md:group-hover/carousel:opacity-100 transition hover:bg-ink/70"
            >
              <FiChevronRight size={14} />
            </button>

            <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1">
              {images.map((img, i) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={(e) => { e.preventDefault(); e.stopPropagation(); goTo(i); }}
                  aria-label={`Ir a imagen ${i + 1}`}
                  className={`h-1.5 rounded-full transition-all ${i === index ? 'w-4 bg-cream' : 'w-1.5 bg-cream/50 hover:bg-cream/70'}`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {lightboxOpen && (
        <ImageLightbox
          images={images.map((img) => ({ id: img.id, src: storageUrl(img.path) ?? '', alt }))}
          index={index}
          onIndexChange={goTo}
          onClose={closeLightbox}
        />
      )}
    </>
  );
}