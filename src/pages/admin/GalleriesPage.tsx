import { useEffect, useState } from 'react';
import { FiPlus } from 'react-icons/fi';
import { galleriesApi } from '../../api/galleries';
import { GalleryCard } from '../../components/galleries/GalleryCard';
import { GalleryDetailDrawer } from '../../components/galleries/GalleryDetailDrawer';
import { alerts } from '../../lib/alerts';
import type { Gallery } from '../../types';

export function GalleriesPage() {
  const [galleries, setGalleries] = useState<Gallery[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState('');
  const [showNewForm, setShowNewForm] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  function load() {
    setLoading(true);
    galleriesApi.list()
      .then((res) => setGalleries(res.data))
      .catch(() => alerts.error('No pudimos cargar las galerías.'))
      .finally(() => setLoading(false));
  }

  useEffect(load, []);

  async function handleCreate() {
    if (!newName.trim()) return;
    setCreating(true);
    try {
      await galleriesApi.create(newName.trim());
      setNewName('');
      setShowNewForm(false);
      load();
    } catch {
      alerts.error('No pudimos crear el álbum.');
    } finally {
      setCreating(false);
    }
  }

  function openGallery(id: number) {
    setSelectedId(id);
    setDrawerOpen(true);
  }

  async function handleDelete(gallery: Gallery) {
    const confirmed = await alerts.confirm(`Se eliminará el álbum "${gallery.name}" junto con todas sus fotos. Esta acción no se puede deshacer.`, 'Sí, eliminar álbum');
    if (!confirmed) return;
    try {
      await galleriesApi.remove(gallery.id);
      alerts.success('Álbum eliminado.');
      load();
    } catch {
      alerts.error('No pudimos eliminar el álbum.');
    }
  }

  return (
    <div className="p-8">
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="font-display text-2xl text-ink">Galerías</h1>
          <p className="text-sm text-ink/50 font-body mt-1">El portafolio de trabajos de tu negocio.</p>
        </div>
        <button onClick={() => setShowNewForm((v) => !v)} className="flex items-center gap-1.5 rounded-lg bg-ink px-4 py-2 text-sm font-semibold font-body text-cream hover:bg-ink-soft transition">
          <FiPlus size={16} /> Nuevo álbum
        </button>
      </div>

      {showNewForm && (
        <div className="flex gap-2 mb-6">
          <input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Nombre del álbum (ej. Antes y después)"
            className="flex-1 rounded-lg border border-ink/15 bg-white px-3 py-2.5 text-sm font-body focus:outline-none focus:ring-2 focus:ring-brass/40"
          />
          <button onClick={handleCreate} disabled={creating} className="rounded-lg bg-ink px-4 text-sm font-semibold font-body text-cream hover:bg-ink-soft transition disabled:opacity-60">
            {creating ? '...' : 'Crear'}
          </button>
        </div>
      )}

      {loading ? (
        <p className="text-sm text-ink/40 font-body">Cargando galerías...</p>
      ) : galleries.length === 0 ? (
        <div className="rounded-xl border border-dashed border-ink/15 py-16 text-center">
          <p className="text-sm text-ink/40 font-body">Aún no tienes álbumes creados.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {galleries.map((g, i) => (
            <GalleryCard key={g.id} gallery={g} index={i} onSelect={() => openGallery(g.id)} onDelete={() => handleDelete(g)} />
          ))}
        </div>
      )}

      <GalleryDetailDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} galleryId={selectedId} onChanged={load} />
    </div>
  );
}