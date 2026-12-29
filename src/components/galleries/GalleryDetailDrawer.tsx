import { useEffect, useState, type ChangeEvent } from 'react';
import { FiTrash2, FiImage, FiCheck, FiX, FiXCircle } from 'react-icons/fi';
import { Drawer } from '../ui/Drawer';
import { Select } from '../ui/Select';
import { alerts } from '../../lib/alerts';
import { storageUrl } from '../../lib/storage';
import { galleriesApi } from '../../api/galleries';
import { servicesApi } from '../../api/services';
import type { Gallery, GalleryImageItem, GalleryImageType, Service } from '../../types';

const TYPE_LABELS: Record<GalleryImageType, string> = {
  antes: 'Antes',
  despues: 'Después',
  general: 'General',
};

const TYPE_ORDER: GalleryImageType[] = ['antes', 'despues', 'general'];

const ACCENT_COLORS = [
  '#C9A15A', '#4F7A73', '#B5654D', '#5B7FA6',
  '#7C8471', '#8B6F9E', '#A65D57', '#6B8E7F',
  '#C08552', '#5C6B73', '#9C7A5B', '#14161A',
];


export function GalleryDetailDrawer({ open, onClose, galleryId, onChanged }: {
  open: boolean;
  onClose: () => void;
  galleryId: number | null;
  onChanged: () => void;
}) {
  const [gallery, setGallery] = useState<Gallery | null>(null);
  const [loading, setLoading] = useState(false);

  const [editingName, setEditingName] = useState(false);
  const [name, setName] = useState('');
  const [savingName, setSavingName] = useState(false);

  const [services, setServices] = useState<Service[]>([]);
  const [uploadType, setUploadType] = useState<GalleryImageType>('general');
  const [uploadServiceId, setUploadServiceId] = useState('');
  const [uploading, setUploading] = useState(false);

  function load() {
    if (!galleryId) return;
    setLoading(true);
    galleriesApi.show(galleryId)
      .then((res) => { setGallery(res.data); setName(res.data.name); })
      .catch(() => alerts.error('No pudimos cargar el álbum.'))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    if (!open) return;
    load();
    servicesApi.list().then((res) => setServices(res.data)).catch(() => {});
    setEditingName(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, galleryId]);

  async function saveName() {
    if (!gallery || !name.trim()) return;
    setSavingName(true);
    try {
      const res = await galleriesApi.update(gallery.id, { name: name.trim() });
      setGallery((g) => (g ? { ...g, name: res.data.name } : g));
      setEditingName(false);
      onChanged();
    } catch {
      alerts.error('No pudimos renombrar el álbum.');
    } finally {
      setSavingName(false);
    }
  }

  async function selectAccentColor(color: string) {
    if (!gallery) return;
    setGallery((g) => (g ? { ...g, accent_color: color } : g));
    try {
      await galleriesApi.update(gallery.id, { accent_color: color });
      onChanged();
    } catch {
      alerts.error('No pudimos guardar el color.');
    }
  }

  async function handleUpload(e: ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files || files.length === 0 || !gallery) return;
    setUploading(true);
    let successCount = 0;

    for (const file of Array.from(files)) {
      try {
        const res = await galleriesApi.uploadImage(gallery.id, file, {
          type: uploadType,
          service_id: uploadServiceId ? Number(uploadServiceId) : undefined,
        });
        setGallery((g) => (g ? { ...g, images: [...(g.images ?? []), res.data] } : g));
        successCount++;
      } catch {
        // seguimos con el resto de archivos aunque uno falle
      }
    }

    setUploading(false);
    e.target.value = '';
    onChanged();

    if (successCount === files.length) {
      alerts.success(`${successCount} foto${successCount === 1 ? '' : 's'} subida${successCount === 1 ? '' : 's'}.`);
    } else {
      alerts.error(`Se subieron ${successCount} de ${files.length} fotos. Revisa que las demás sean JPG, PNG o WEBP.`);
    }
  }

  async function handleDeleteImage(image: GalleryImageItem) {
    const confirmed = await alerts.confirm('Se eliminará esta foto del álbum.', 'Sí, eliminar');
    if (!confirmed) return;
    try {
      await galleriesApi.deleteImage(image.id);
      setGallery((g) => (g ? { ...g, images: (g.images ?? []).filter((i) => i.id !== image.id) } : g));
      onChanged();
    } catch {
      alerts.error('No pudimos eliminar la imagen.');
    }
  }

  async function handleClearAll() {
    if (!gallery || (gallery.images?.length ?? 0) === 0) return;
    const confirmed = await alerts.confirm(`Se eliminarán las ${gallery.images?.length} fotos de este álbum. El álbum en sí no se borra.`, 'Sí, vaciar álbum');
    if (!confirmed) return;
    try {
      const res = await galleriesApi.clearImages(gallery.id);
      alerts.success(res.data.message);
      setGallery((g) => (g ? { ...g, images: [] } : g));
      onChanged();
    } catch {
      alerts.error('No pudimos vaciar el álbum.');
    }
  }

  async function handleDeleteGallery() {
    if (!gallery) return;
    const confirmed = await alerts.confirm(`Se eliminará el álbum "${gallery.name}" junto con todas sus fotos. Esta acción no se puede deshacer.`, 'Sí, eliminar álbum');
    if (!confirmed) return;
    try {
      await galleriesApi.remove(gallery.id);
      alerts.success('Álbum eliminado.');
      onChanged();
      onClose();
    } catch {
      alerts.error('No pudimos eliminar el álbum.');
    }
  }

  const grouped = TYPE_ORDER
    .map((type) => ({ type, images: (gallery?.images ?? []).filter((i) => i.type === type) }))
    .filter((g) => g.images.length > 0);

  return (
    <Drawer open={open} onClose={onClose} title="Álbum">
      {loading || !gallery ? (
        <p className="text-sm text-ink/40 font-body">Cargando...</p>
      ) : (
        <div className="space-y-6">
          <div>
            {editingName ? (
              <div className="flex items-center gap-2">
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  autoFocus
                  className="flex-1 rounded-lg border border-brass/50 px-3 py-2 text-sm font-body focus:outline-none"
                />
                <button onClick={saveName} disabled={savingName} className="text-teal hover:text-teal/70 p-1"><FiCheck size={16} /></button>
                <button onClick={() => { setEditingName(false); setName(gallery.name); }} className="text-ink/40 hover:text-ink p-1"><FiX size={16} /></button>
              </div>
            ) : (
              <button onClick={() => setEditingName(true)} className="text-left">
                <p className="font-display text-lg text-ink hover:text-brass transition">{gallery.name}</p>
                <p className="text-xs text-ink/40 font-body">Clic para renombrar</p>
              </button>
            )}
          </div>

          <div>
            <p className="text-xs font-medium text-ink/70 font-body mb-2">Color del álbum</p>
            <div className="grid grid-cols-7 gap-2">
              {ACCENT_COLORS.map((color) => (
                <button
                  key={color}
                  onClick={() => selectAccentColor(color)}
                  className="h-8 w-8 rounded-full transition hover:scale-110"
                  style={{
                    backgroundColor: color,
                    boxShadow: gallery.accent_color === color ? `0 0 0 2px white, 0 0 0 4px ${color}` : 'none',
                  }}
                  aria-label={`Elegir color ${color}`}
                />
              ))}
              <label
                className="h-8 w-8 rounded-full flex items-center justify-center cursor-pointer border border-dashed border-ink/25 hover:border-ink/50 transition relative overflow-hidden"
                style={{
                  background: gallery.accent_color && !ACCENT_COLORS.includes(gallery.accent_color)
                    ? gallery.accent_color
                    : 'conic-gradient(from 0deg, #C9A15A, #4F7A73, #B5654D, #5B7FA6, #C9A15A)',
                  boxShadow: gallery.accent_color && !ACCENT_COLORS.includes(gallery.accent_color) ? `0 0 0 2px white, 0 0 0 4px ${gallery.accent_color}` : 'none',
                }}
              >
                <input
                  type="color"
                  value={gallery.accent_color ?? '#C9A15A'}
                  onChange={(e) => selectAccentColor(e.target.value)}
                  className="opacity-0 absolute inset-0 cursor-pointer"
                  aria-label="Elegir color personalizado"
                />
              </label>
            </div>
            <p className="text-[11px] text-ink/30 font-body mt-1.5">12 colores curados, o elige el tuyo con el círculo con borde punteado.</p>
          </div>

          <div className="rounded-lg border border-dashed border-ink/15 p-4">
            <p className="text-xs font-medium text-ink/70 font-body mb-3">Subir fotos nuevas</p>
            <div className="grid grid-cols-2 gap-2 mb-3">
              <Select label="Tipo" value={uploadType} onChange={(e) => setUploadType(e.target.value as GalleryImageType)}>
                <option value="general">General</option>
                <option value="antes">Antes</option>
                <option value="despues">Después</option>
              </Select>
              <Select label="Servicio (opcional)" value={uploadServiceId} onChange={(e) => setUploadServiceId(e.target.value)}>
                <option value="">Sin asociar</option>
                {services.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </Select>
            </div>
            <label className="flex items-center justify-center gap-1.5 rounded-lg bg-ink px-3 py-2.5 text-xs font-semibold font-body text-cream hover:bg-ink-soft transition cursor-pointer">
              {uploading ? 'Subiendo...' : 'Elegir fotos (puedes seleccionar varias)'}
              <input type="file" multiple accept="image/jpeg,image/png,image/webp" className="hidden" onChange={handleUpload} disabled={uploading} />
            </label>
          </div>

          {grouped.length === 0 ? (
            <div className="rounded-xl border border-dashed border-ink/15 py-10 text-center">
              <FiImage size={22} className="mx-auto mb-2 text-ink/15" />
              <p className="text-sm text-ink/40 font-body">Este álbum aún no tiene fotos.</p>
            </div>
          ) : (
            <>
              {grouped.map(({ type, images }) => (
                <div key={type}>
                  <h3 className="font-mono text-xs uppercase tracking-[0.15em] text-ink/40 mb-2">{TYPE_LABELS[type]}</h3>
                <div className="grid grid-cols-3 gap-2">
                    {images.map((image, i) => (
                      <div
                        key={image.id}
                        className="relative aspect-square rounded-lg overflow-hidden border border-ink/10 animate-fade-in-up"
                        style={{ animationDelay: `${i * 40}ms` }}
                      >
                        <img src={storageUrl(image.path) ?? ''} alt="" className="h-full w-full object-cover transition-transform duration-300 hover:scale-110" />
                        <button
                          onClick={() => handleDeleteImage(image)}
                          className="absolute top-1 right-1 flex h-6 w-6 items-center justify-center rounded-full bg-white/90 backdrop-blur-sm text-ink/50 hover:text-red-500 shadow-sm transition"
                          aria-label="Eliminar foto"
                        >
                          <FiTrash2 size={12} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ))}

              <button onClick={handleClearAll} className="flex items-center gap-1.5 text-xs text-ink/40 hover:text-red-500 transition font-body">
                <FiXCircle size={13} /> Vaciar álbum (elimina todas las fotos)
              </button>
            </>
          )}

          <div className="pt-4 border-t border-ink/10">
            <button onClick={handleDeleteGallery} className="w-full flex items-center justify-center gap-1.5 rounded-lg border border-red-200 px-4 py-2.5 text-sm font-medium font-body text-red-500 hover:bg-red-50 transition">
              <FiTrash2 size={14} /> Eliminar álbum completo
            </button>
          </div>
        </div>
      )}
    </Drawer>
  );
}