import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { FiX, FiImage } from 'react-icons/fi';
import { isAxiosError } from 'axios';
import { Drawer } from '../ui/Drawer';
import { Input } from '../ui/Input';
import { Textarea } from '../ui/Textarea';
import { Select } from '../ui/Select';
import { Switch } from '../ui/Switch';
import { Button } from '../ui/Button';
import { servicesApi, type ServicePayload } from '../../api/services';
import { storageUrl } from '../../lib/storage';
import { alerts } from '../../lib/alerts';
import type { Service, ServiceCategory, ServiceImage, ApiError } from '../../types';

const emptyForm: ServicePayload = {
  service_category_id: null,
  name: '',
  description: '',
  price: 0,
  duration_minutes: 30,
  status: 'activo',
};

interface PendingImage {
  id: string;
  file: File;
  previewUrl: string;
}

export function ServiceFormDrawer({ open, onClose, service, categories, onSaved, onManageCategories }: {
  open: boolean;
  onClose: () => void;
  service: Service | null;
  categories: ServiceCategory[];
  onSaved: () => void;
  onManageCategories: () => void;
}) {
  const [form, setForm] = useState<ServicePayload>(emptyForm);
  const [images, setImages] = useState<ServiceImage[]>([]);
  const [pendingImages, setPendingImages] = useState<PendingImage[]>([]);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string[]>>({});

  const isEditing = service !== null;

  useEffect(() => {
    if (!open) return;
    setErrors({});
    if (service) {
      setForm({
        service_category_id: service.service_category_id,
        name: service.name,
        description: service.description ?? '',
        price: parseFloat(service.price),
        duration_minutes: service.duration_minutes,
        status: service.status,
      });
      setImages(service.images ?? []);
    } else {
      setForm(emptyForm);
      setImages([]);
    }
  }, [open, service]);

  useEffect(() => {
    if (open) return;
    setPendingImages((prev) => {
      prev.forEach((p) => URL.revokeObjectURL(p.previewUrl));
      return [];
    });
  }, [open]);

  function update<K extends keyof ServicePayload>(field: K, value: ServicePayload[K]) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setErrors({});

    try {
      if (isEditing) {
        await servicesApi.update(service.id, form);
        alerts.success('Servicio actualizado.');
      } else {
        const created = await servicesApi.create(form);

        if (pendingImages.length > 0) {
          const results = await Promise.allSettled(
            pendingImages.map((p) => servicesApi.uploadImage(created.data.id, p.file))
          );
          const failedCount = results.filter((r) => r.status === 'rejected').length;
          if (failedCount > 0) {
            alerts.error(`El servicio se creó, pero ${failedCount} foto(s) no se pudieron subir. Puedes agregarlas editando el servicio.`);
          }
        }

        alerts.success('Servicio creado.');
      }
      onSaved();
      onClose();
    } catch (err) {
      if (isAxiosError<ApiError>(err) && err.response?.status === 422) {
        setErrors(err.response.data.errors ?? {});
      } else {
        alerts.error('No pudimos guardar el servicio.');
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleImageUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (isEditing && service) {
      setUploading(true);
      try {
        const res = await servicesApi.uploadImage(service.id, file);
        setImages((prev) => [...prev, res.data]);
      } catch {
        alerts.error('No pudimos subir la imagen. Solo se aceptan JPG, PNG o WEBP.');
      } finally {
        setUploading(false);
      }
      return;
    }

    setPendingImages((prev) => [
      ...prev,
      { id: crypto.randomUUID(), file, previewUrl: URL.createObjectURL(file) },
    ]);
  }

  async function handleImageDelete(image: ServiceImage) {
    const confirmed = await alerts.confirm('Se eliminará esta imagen del servicio.', 'Sí, eliminar');
    if (!confirmed) return;
    try {
      await servicesApi.deleteImage(image.id);
      setImages((prev) => prev.filter((i) => i.id !== image.id));
    } catch {
      alerts.error('No pudimos eliminar la imagen.');
    }
  }

  function handlePendingImageDelete(id: string) {
    setPendingImages((prev) => {
      const target = prev.find((p) => p.id === id);
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((p) => p.id !== id);
    });
  }

  return (
    <Drawer open={open} onClose={onClose} title={isEditing ? 'Editar servicio' : 'Nuevo servicio'}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input label="Nombre del servicio" name="name" value={form.name} onChange={(e) => update('name', e.target.value)} error={errors.name?.[0]} required />
        <Textarea label="Descripción" name="description" value={form.description ?? ''} onChange={(e) => update('description', e.target.value)} error={errors.description?.[0]} />

        <div>
          <Select
            label="Categoría"
            name="service_category_id"
            value={form.service_category_id ?? ''}
            onChange={(e) => update('service_category_id', e.target.value ? Number(e.target.value) : null)}
            error={errors.service_category_id?.[0]}
          >
            <option value="">Sin categoría</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </Select>
          <button type="button" onClick={onManageCategories} className="mt-1.5 text-xs text-ink/50 hover:text-brass transition">
            + Gestionar categorías
          </button>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Input label="Precio (COP)" type="number" name="price" min={0} step={500} value={form.price} onChange={(e) => update('price', Number(e.target.value))} error={errors.price?.[0]} required />
          <Input label="Duración (min)" type="number" name="duration_minutes" min={5} step={5} value={form.duration_minutes} onChange={(e) => update('duration_minutes', Number(e.target.value))} error={errors.duration_minutes?.[0]} required />
        </div>

        <Switch checked={form.status === 'activo'} onChange={(v) => update('status', v ? 'activo' : 'inactivo')} label={form.status === 'activo' ? 'Servicio activo (reservable)' : 'Servicio inactivo (oculto)'} />

        <div>
          <h3 className="font-mono text-xs uppercase tracking-[0.15em] text-ink/40 mb-3">Fotos del servicio</h3>
          <div className="grid grid-cols-3 gap-2 mb-2">
            {isEditing
              ? images.map((img) => (
                  <div key={img.id} className="relative aspect-square rounded-lg overflow-hidden border border-ink/10">
                    <img src={storageUrl(img.path) ?? ''} alt="" className="h-full w-full object-cover" />
                    <button
                      type="button"
                      onClick={() => handleImageDelete(img)}
                      aria-label="Eliminar imagen"
                      className="absolute top-1 right-1 flex h-6 w-6 items-center justify-center rounded-full bg-ink/70 text-cream hover:bg-red-500 transition"
                    >
                      <FiX size={14} />
                    </button>
                  </div>
                ))
              : pendingImages.map((img) => (
                  <div key={img.id} className="relative aspect-square rounded-lg overflow-hidden border border-ink/10">
                    <img src={img.previewUrl} alt="" className="h-full w-full object-cover" />
                    <button
                      type="button"
                      onClick={() => handlePendingImageDelete(img.id)}
                      aria-label="Eliminar imagen"
                      className="absolute top-1 right-1 flex h-6 w-6 items-center justify-center rounded-full bg-ink/70 text-cream hover:bg-red-500 transition"
                    >
                      <FiX size={14} />
                    </button>
                  </div>
                ))}
            <label className="aspect-square rounded-lg border border-dashed border-ink/20 flex items-center justify-center cursor-pointer hover:border-brass transition text-ink/30 hover:text-brass">
              {uploading ? <span className="text-xs">...</span> : <FiImage size={18} />}
              <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={handleImageUpload} disabled={uploading} />
            </label>
          </div>
          {!isEditing && pendingImages.length > 0 && (
            <p className="text-xs text-ink/40 font-body">Las fotos se subirán al crear el servicio.</p>
          )}
        </div>

        <Button type="submit" loading={saving}>{isEditing ? 'Guardar cambios' : 'Crear servicio'}</Button>
      </form>
    </Drawer>
  );
}