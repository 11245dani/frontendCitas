import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { FiCamera } from 'react-icons/fi';
import { isAxiosError } from 'axios';
import { Drawer } from '../ui/Drawer';
import { Input } from '../ui/Input';
import { Switch } from '../ui/Switch';
import { Button } from '../ui/Button';
import { Avatar } from '../ui/Avatar';
import { workersApi, type WorkerPayload } from '../../api/workers';
import { alerts } from '../../lib/alerts';
import { useAuth } from '../../context/AuthContext';
import type { Worker, ApiError } from '../../types';

const emptyForm: WorkerPayload = { name: '', phone: '', is_visible: true };

export function WorkerFormDrawer({ open, onClose, worker, onSaved }: {
  open: boolean;
  onClose: () => void;
  worker: Worker | null;
  onSaved: () => void;
}) {
  const { user } = useAuth();
  const [form, setForm] = useState<WorkerPayload>(emptyForm);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string[]>>({});

  const isEditing = worker !== null;
  const isSelf = worker?.user_id === user?.id;

  useEffect(() => {
    if (!open) return;
    setErrors({});
    setPhotoFile(null);
    setPhotoPreview(null);
    setForm(worker ? { name: worker.name, phone: worker.phone ?? '', is_visible: worker.is_visible } : emptyForm);
  }, [open, worker]);

  function update<K extends keyof WorkerPayload>(field: K, value: WorkerPayload[K]) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  function handlePhotoChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setErrors({});

    try {
      let current = worker;

      if (isEditing) {
        await workersApi.update(worker!.id, form);
      } else {
        const res = await workersApi.create(form);
        current = res.data;
      }

      if (photoFile && current) {
        await workersApi.uploadPhoto(current.id, photoFile);
      }

      alerts.success(isEditing ? 'Trabajador actualizado.' : 'Trabajador creado.');
      onSaved();
      onClose();
    } catch (err) {
      if (isAxiosError<ApiError>(err) && err.response?.status === 422) {
        setErrors(err.response.data.errors ?? {});
      } else {
        alerts.error('No pudimos guardar el trabajador.');
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <Drawer open={open} onClose={onClose} title={isEditing ? 'Editar trabajador' : 'Nuevo trabajador'}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex items-center gap-4">
          <div className="relative">
            <Avatar src={photoPreview ?? worker?.photo} name={form.name || 'Trabajador'} size={64} />
            <label className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-ink text-cream cursor-pointer hover:bg-ink-soft transition">
              <FiCamera size={12} />
              <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={handlePhotoChange} />
            </label>
          </div>
          <p className="text-xs text-ink/40 font-body">JPG, PNG o WEBP · máx 4MB</p>
        </div>

        <Input label="Nombre completo" name="name" value={form.name} onChange={(e) => update('name', e.target.value)} error={errors.name?.[0]} required />
        <Input label="Teléfono" type="tel" name="phone" value={form.phone ?? ''} onChange={(e) => update('phone', e.target.value)} error={errors.phone?.[0]} />

        <Switch
          checked={form.is_visible ?? true}
          onChange={(v) => update('is_visible', v)}
          label={isSelf ? 'Mostrarme como trabajador' : 'Visible para reservas'}
        />
        {isSelf && (
          <p className="text-xs text-ink/40 font-body -mt-2">
            Si lo desactivas, sigues siendo el administrador del negocio, pero los clientes ya no podrán elegirte para atenderlos.
          </p>
        )}

        <Button type="submit" loading={saving}>{isEditing ? 'Guardar cambios' : 'Crear trabajador'}</Button>
      </form>
    </Drawer>
  );
}