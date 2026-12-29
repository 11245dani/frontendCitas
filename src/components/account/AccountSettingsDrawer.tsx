import { useState, type ChangeEvent, type FormEvent } from 'react';
import { FiCamera } from 'react-icons/fi';
import { isAxiosError } from 'axios';
import { Drawer } from '../ui/Drawer';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { Avatar } from '../ui/Avatar';
import { useAuth } from '../../context/AuthContext';
import { authApi } from '../../api/auth';
import api from '../../api/axios';
import { alerts } from '../../lib/alerts';
import type { ApiError } from '../../types';

export function AccountSettingsDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { user, setUser } = useAuth();
  const [name, setName] = useState(user?.name ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string[]>>({});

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
      if (photoFile) {
        await authApi.uploadPhoto(photoFile);
      }
      await api.put('/auth/profile', { name, phone });

      const fresh = await authApi.me();
      setUser(fresh.data);
      alerts.success('Perfil actualizado.');
      setPhotoFile(null);
      onClose();
    } catch (err) {
      if (isAxiosError<ApiError>(err) && err.response?.status === 422) {
        setErrors(err.response.data.errors ?? {});
      } else {
        alerts.error('No pudimos guardar los cambios.');
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <Drawer open={open} onClose={onClose} title="Mi perfil">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex items-center gap-4 mb-2">
          <div className="relative">
            <Avatar src={photoPreview ?? user?.photo} name={user?.name ?? ''} size={64} />
            <label className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-ink text-cream cursor-pointer hover:bg-ink-soft transition">
              <FiCamera size={12} />
              <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={handlePhotoChange} />
            </label>
          </div>
          <p className="text-xs text-ink/40 font-body">JPG, PNG o WEBP · máx 4MB</p>
        </div>
        <Input label="Nombre completo" value={name} onChange={(e) => setName(e.target.value)} error={errors.name?.[0]} required />
        <Input label="Teléfono" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} error={errors.phone?.[0]} placeholder="Tu número de contacto" />
        <Button type="submit" loading={saving}>Guardar cambios</Button>
      </form>
    </Drawer>
  );
}