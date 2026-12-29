import { storageUrl } from '../../lib/storage';
import type { PublicGalleryAlbum } from '../../types';
import { PublicScrollTitle } from './PublicScrollTitle';
import { Reveal } from './Reveal';

export function PublicGallery({ albums }: { albums: PublicGalleryAlbum[] }) {
  const withPhotos = albums.filter((a) => a.images.length > 0);

  return (
    <section>
      <div className="mb-6" style={{ color: 'var(--pub-primary)' }}>
        <PublicScrollTitle size="section">Nuestros trabajos</PublicScrollTitle>
      </div>
      {withPhotos.length === 0 ? (
        <p className="text-sm text-ink/40 font-body italic">Este negocio todavía no ha compartido fotos de sus trabajos.</p>
      ) : (
      <div className="space-y-8">
        {withPhotos.map((album) => (
          <div key={album.id}>
            <div className="flex items-center gap-2 mb-3">
              {album.accent_color && <span className="h-2 w-2 rounded-full" style={{ backgroundColor: album.accent_color }} />}
              <p className="font-display text-sm text-ink">{album.name}</p>
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-2">
              {album.images.slice(0, 12).map((img, idx) => (
                <Reveal key={img.id} delay={Math.min(idx, 10) * 45}>
                  <div className="aspect-square rounded-lg overflow-hidden border border-ink/10">
                    <img src={storageUrl(img.path) ?? ''} alt="" className="h-full w-full object-cover hover:scale-110 transition duration-300" />
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        ))}
      </div>
      )}
    </section>
  );
}