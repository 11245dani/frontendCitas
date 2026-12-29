import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { FiCamera, FiImage, FiX } from 'react-icons/fi';
import { isAxiosError } from 'axios';
import { Drawer } from '../ui/Drawer';
import { Input } from '../ui/Input';
import { Textarea } from '../ui/Textarea';
import { Button } from '../ui/Button';
import { Avatar } from '../ui/Avatar';
import { businessApi } from '../../api/business';
import { alerts } from '../../lib/alerts';
import { useAuth } from '../../context/AuthContext';
import { storageUrl } from '../../lib/storage';
import type { Business, ApiError } from '../../types';

const PAYMENT_OPTIONS = [
  { value: 'efectivo', label: 'Efectivo' },
  { value: 'tarjeta', label: 'Tarjeta' },
  { value: 'transferencia', label: 'Transferencia' },
];

export function BusinessSettingsDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { user, setUser } = useAuth();
  const [business, setBusiness] = useState<Business | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [removingPortada, setRemovingPortada] = useState(false);
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [portadaFile, setPortadaFile] = useState<File | null>(null);
  const [portadaPreview, setPortadaPreview] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setLoading(true);
    businessApi.get()
      .then((res) => setBusiness(res.data))
      .catch(() => alerts.error('No pudimos cargar los datos del negocio.'))
      .finally(() => setLoading(false));
  }, [open]);

  function update<K extends keyof Business>(field: K, value: Business[K]) {
    setBusiness((b) => (b ? { ...b, [field]: value } : b));
  }

  function togglePaymentMethod(value: string) {
    if (!business) return;
    const current = business.payment_methods ?? [];
    const next = current.includes(value) ? current.filter((m) => m !== value) : [...current, value];
    update('payment_methods', next);
  }

  function handleLogoChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setLogoFile(file);
    setLogoPreview(URL.createObjectURL(file));
  }

  function handlePortadaChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setPortadaFile(file);
    setPortadaPreview(URL.createObjectURL(file));
  }

  async function handleRemovePortada() {
    if (!business) return;
    if (portadaFile) {
      setPortadaFile(null);
      setPortadaPreview(null);
      return;
    }
    if (!business.portada) return;
    if (!window.confirm('¿Quitar la imagen de portada?')) return;

    setRemovingPortada(true);
    try {
      const res = await businessApi.deletePortada();
      setBusiness(res.data);
      if (user) setUser({ ...user, business: res.data });
      alerts.success('Portada eliminada.');
    } catch {
      alerts.error('No pudimos quitar la portada. Intenta de nuevo.');
    } finally {
      setRemovingPortada(false);
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!business) return;
    setSaving(true);
    setErrors({});

    try {
      if (logoFile) {
        await businessApi.uploadLogo(logoFile);
      }
      if (portadaFile) {
        await businessApi.uploadPortada(portadaFile);
      }

      const res = await businessApi.update({
        name: business.name,
        description: business.description,
        address: business.address,
        phone: business.phone,
        email: business.email,
        primary_color: business.primary_color,
        secondary_color: business.secondary_color,
        facebook_url: business.facebook_url,
        instagram_url: business.instagram_url,
        cancellation_policy: business.cancellation_policy,
        payment_methods: business.payment_methods,
      });

      setBusiness(res.data);
      if (user) setUser({ ...user, business: res.data });
      alerts.success('Datos del negocio actualizados.');
      setLogoFile(null);
      setPortadaFile(null);
      onClose();
    } catch (err) {
      if (isAxiosError<ApiError>(err) && err.response?.status === 422) {
        setErrors(err.response.data.errors ?? {});
      } else {
        alerts.error('No pudimos guardar los cambios. Intenta de nuevo.');
      }
    } finally {
      setSaving(false);
    }
  }

  const currentPortadaUrl = portadaPreview ?? storageUrl(business?.portada ?? null);

  return (
    <Drawer open={open} onClose={onClose} title="Configuración del negocio">
      {loading || !business ? (
        <p className="text-sm text-ink/40 font-body">Cargando...</p>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="flex items-center gap-4">
            <div className="relative">
              <Avatar src={logoPreview ?? business.logo} name={business.name} size={64} />
              <label className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-ink text-cream cursor-pointer hover:bg-ink-soft transition">
                <FiCamera size={12} />
                <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={handleLogoChange} />
              </label>
            </div>
            <div>
              <p className="text-sm font-medium text-ink font-body">Logo del negocio</p>
              <p className="text-xs text-ink/40 font-body">JPG, PNG o WEBP · máx 4MB</p>
            </div>
          </div>

          <div>
            <p className="text-sm font-medium text-ink font-body mb-2">Imagen de portada</p>
            <div className="relative flex h-36 w-full items-center justify-center overflow-hidden rounded-xl border border-dashed border-ink/20 bg-cream/60">
              {currentPortadaUrl ? (
                <>
                  <img src={currentPortadaUrl} alt="Portada" className="h-full w-full object-cover" />
                  <button
                    type="button"
                    onClick={handleRemovePortada}
                    disabled={removingPortada}
                    className="absolute top-2 right-2 flex h-7 w-7 items-center justify-center rounded-full bg-ink/70 text-cream hover:bg-ink transition disabled:opacity-50"
                    aria-label="Quitar portada"
                  >
                    <FiX size={14} />
                  </button>
                  <label className="absolute bottom-2 right-2 inline-flex items-center gap-1.5 rounded-full bg-cream/90 hover:bg-cream px-3 py-1.5 text-xs font-medium font-body text-ink cursor-pointer transition">
                    <FiCamera size={12} /> Cambiar
                    <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={handlePortadaChange} />
                  </label>
                </>
              ) : (
                <label className="flex h-full w-full flex-col items-center justify-center gap-1.5 text-ink/40 cursor-pointer hover:text-ink/60 transition">
                  <FiImage size={20} />
                  <span className="text-xs font-body px-6 text-center">Sube una imagen panorámica para el hero de tu página pública</span>
                  <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={handlePortadaChange} />
                </label>
              )}
            </div>
            <p className="text-xs text-ink/40 font-body mt-1.5">JPG, PNG o WEBP · máx 6MB · recomendada 1920×1080 o más ancha</p>
          </div>

          <div className="space-y-4">
            <h3 className="font-mono text-xs uppercase tracking-[0.15em] text-ink/40">Datos básicos</h3>
            <Input label="Nombre del negocio" name="name" value={business.name} onChange={(e) => update('name', e.target.value)} error={errors.name?.[0]} required />
            <Textarea label="Descripción" name="description" value={business.description ?? ''} onChange={(e) => update('description', e.target.value)} error={errors.description?.[0]} />
            <Input label="Dirección" name="address" value={business.address ?? ''} onChange={(e) => update('address', e.target.value)} error={errors.address?.[0]} />
            <Input label="Teléfono" name="phone" value={business.phone ?? ''} onChange={(e) => update('phone', e.target.value)} error={errors.phone?.[0]} />
            <Input label="Email de contacto" type="email" name="email" value={business.email ?? ''} onChange={(e) => update('email', e.target.value)} error={errors.email?.[0]} />
          </div>

          <div className="space-y-4">
            <h3 className="font-mono text-xs uppercase tracking-[0.15em] text-ink/40">Colores de marca</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-ink/80 font-body">Color primario</label>
                <input type="color" value={business.primary_color} onChange={(e) => update('primary_color', e.target.value)} className="h-10 w-full rounded-lg border border-ink/15 cursor-pointer" />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-ink/80 font-body">Color secundario</label>
                <input type="color" value={business.secondary_color} onChange={(e) => update('secondary_color', e.target.value)} className="h-10 w-full rounded-lg border border-ink/15 cursor-pointer" />
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="font-mono text-xs uppercase tracking-[0.15em] text-ink/40">Redes sociales</h3>
            <Input label="Facebook" name="facebook_url" value={business.facebook_url ?? ''} onChange={(e) => update('facebook_url', e.target.value)} error={errors.facebook_url?.[0]} placeholder="https://facebook.com/..." />
            <Input label="Instagram" name="instagram_url" value={business.instagram_url ?? ''} onChange={(e) => update('instagram_url', e.target.value)} error={errors.instagram_url?.[0]} placeholder="https://instagram.com/..." />
          </div>

          <div className="space-y-4">
            <h3 className="font-mono text-xs uppercase tracking-[0.15em] text-ink/40">Políticas y pagos</h3>
            <Textarea label="Política de cancelación" name="cancellation_policy" value={business.cancellation_policy ?? ''} onChange={(e) => update('cancellation_policy', e.target.value)} error={errors.cancellation_policy?.[0]} />
            <div>
              <p className="mb-2 text-sm font-medium text-ink/80 font-body">Métodos de pago aceptados</p>
              <div className="flex flex-wrap gap-2">
                {PAYMENT_OPTIONS.map((opt) => {
                  const active = (business.payment_methods ?? []).includes(opt.value);
                  return (
                    <button
                      type="button"
                      key={opt.value}
                      onClick={() => togglePaymentMethod(opt.value)}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-medium font-body transition border ${active ? 'bg-ink text-cream border-ink' : 'bg-white text-ink/60 border-ink/15 hover:border-ink/30'}`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <Button type="submit" loading={saving}>Guardar cambios</Button>
        </form>
      )}
    </Drawer>
  );
}