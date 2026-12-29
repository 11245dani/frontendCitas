import { useEffect, useState, type FormEvent } from 'react';
import { isAxiosError } from 'axios';
import { Drawer } from '../ui/Drawer';
import { Input } from '../ui/Input';
import { Textarea } from '../ui/Textarea';
import { Select } from '../ui/Select';
import { Switch } from '../ui/Switch';
import { Button } from '../ui/Button';
import { promotionsApi, type PromotionPayload } from '../../api/promotions';
import { alerts } from '../../lib/alerts';
import { todayISO } from '../../lib/date';
import type { Promotion, Service, ApiError } from '../../types';

const emptyForm: PromotionPayload = {
  title: '',
  description: '',
  discount_percentage: 10,
  starts_at: todayISO(),
  ends_at: todayISO(),
  active: true,
  service_id: undefined,
};

export function PromotionFormDrawer({ open, onClose, promotion, services, onSaved }: {
  open: boolean;
  onClose: () => void;
  promotion: Promotion | null;
  services: Service[];
  onSaved: () => void;
}) {
  const [form, setForm] = useState<PromotionPayload>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string[]>>({});

  const isEditing = promotion !== null;

  useEffect(() => {
    if (!open) return;
    setErrors({});
    setForm(promotion ? {
      title: promotion.title,
      description: promotion.description ?? '',
      discount_percentage: parseFloat(promotion.discount_percentage),
      starts_at: promotion.starts_at,
      ends_at: promotion.ends_at,
      active: promotion.active,
      service_id: promotion.service_id ?? undefined,
    } : emptyForm);
  }, [open, promotion]);

  function update<K extends keyof PromotionPayload>(field: K, value: PromotionPayload[K]) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setErrors({});
    try {
      if (isEditing) {
        await promotionsApi.update(promotion!.id, form);
        alerts.success('Promoción actualizada.');
      } else {
        await promotionsApi.create(form);
        alerts.success('Promoción creada.');
      }
      onSaved();
      onClose();
    } catch (err) {
      if (isAxiosError<ApiError>(err) && err.response?.status === 422) {
        setErrors(err.response.data.errors ?? {});
      } else {
        alerts.error('No pudimos guardar la promoción.');
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <Drawer open={open} onClose={onClose} title={isEditing ? 'Editar promoción' : 'Nueva promoción'}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input label="Título" value={form.title} onChange={(e) => update('title', e.target.value)} error={errors.title?.[0]} required />
        <Textarea label="Descripción (opcional)" value={form.description ?? ''} onChange={(e) => update('description', e.target.value)} error={errors.description?.[0]} />

        <Select label="Servicio (opcional)" value={form.service_id ?? ''} onChange={(e) => update('service_id', e.target.value ? Number(e.target.value) : undefined)}>
          <option value="">Todo el negocio</option>
          {services.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </Select>

        <Input label="Descuento (%)" type="number" min={1} max={100} value={form.discount_percentage} onChange={(e) => update('discount_percentage', Number(e.target.value))} error={errors.discount_percentage?.[0]} required />

        <div className="grid grid-cols-2 gap-3">
          <Input label="Desde" type="date" value={form.starts_at} onChange={(e) => update('starts_at', e.target.value)} error={errors.starts_at?.[0]} required />
          <Input label="Hasta" type="date" value={form.ends_at} onChange={(e) => update('ends_at', e.target.value)} error={errors.ends_at?.[0]} required />
        </div>

        <Switch checked={form.active} onChange={(v) => update('active', v)} label="Promoción activa" />

        <Button type="submit" loading={saving}>{isEditing ? 'Guardar cambios' : 'Crear promoción'}</Button>
      </form>
    </Drawer>
  );
}