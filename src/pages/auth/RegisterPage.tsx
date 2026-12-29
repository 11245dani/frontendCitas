import { useState, type FormEvent, type ChangeEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiUser, FiMail, FiLock, FiPhone, FiBriefcase, FiCamera, FiArrowLeft } from 'react-icons/fi';
import { isAxiosError } from 'axios';
import { AuthLayout } from '../../components/auth/AuthLayout';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { Avatar } from '../../components/ui/Avatar';
import { authApi } from '../../api/auth';
import { businessApi } from '../../api/business';
import { useAuth } from '../../context/AuthContext';
import { alerts } from '../../lib/alerts';
import type { ApiError } from '../../types';

type Role = 'cliente' | 'admin';

export function RegisterPage() {
  const { setUser } = useAuth();
  const navigate = useNavigate();
  const [role, setRole] = useState<Role>('cliente');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string[]>>({});

  const [form, setForm] = useState({
    name: '', email: '', phone: '', password: '', password_confirmation: '', business_name: '',
  });

  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);

  function update(field: keyof typeof form) {
    return (e: ChangeEvent<HTMLInputElement>) =>
      setForm((f) => ({ ...f, [field]: e.target.value }));
  }

  function handlePhotoChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setErrors({});

    try {
      const res = role === 'cliente'
        ? await authApi.registerClient({
            name: form.name, email: form.email, phone: form.phone || undefined,
            password: form.password, password_confirmation: form.password_confirmation,
          })
        : await authApi.registerBusiness({
            name: form.name, email: form.email, phone: form.phone || undefined,
            password: form.password, password_confirmation: form.password_confirmation,
            business_name: form.business_name,
          });

      localStorage.setItem('token', res.data.token);
      let user = res.data.business ? { ...res.data.user, business: res.data.business } : res.data.user;

      // La cuenta ya existe y hay token — ahora sí podemos subir la imagen.
      if (photoFile) {
        if (role === 'admin') {
          // El logo es lo importante (visible para clientes): si falla, avisamos.
          try {
            const logoRes = await businessApi.uploadLogo(photoFile);
            user = { ...user, business: logoRes.data };
          } catch {
            alerts.error('La cuenta se creó, pero no pudimos subir el logo. Puedes agregarlo luego desde Configuración.');
          }
          // La foto personal del admin hereda la misma imagen por defecto.
          // Es un "nice to have": si falla, no interrumpimos el registro.
          try {
            const photoRes = await authApi.uploadPhoto(photoFile);
            user = { ...user, photo: photoRes.data.photo };
          } catch {
            // Silencioso a propósito — puede completarlo luego desde "Mi cuenta".
          }
        } else {
          try {
            const photoRes = await authApi.uploadPhoto(photoFile);
            user = { ...user, photo: photoRes.data.photo };
          } catch {
            alerts.error('La cuenta se creó, pero no pudimos subir la foto. Puedes agregarla luego desde Configuración.');
          }
        }
      }

      setUser(user);
      alerts.success('Cuenta creada correctamente.');
      navigate(role === 'admin' ? '/admin' : '/app', { replace: true });
    } catch (err) {
      if (isAxiosError<ApiError>(err) && err.response?.status === 422) {
        setErrors(err.response.data.errors ?? {});
      } else if (isAxiosError<ApiError>(err) && err.response?.status === 429) {
        alerts.error('Demasiados intentos. Espera un minuto antes de volver a intentar.');
      } else {
        alerts.error('No pudimos crear tu cuenta. Intenta de nuevo.');
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout
      eyebrow="Empecemos"
      title="Crea tu cuenta en minutos."
      subtitle="Ya sea que quieras reservar servicios o gestionar tu propio negocio, empieza aquí."
    >
      <Link to="/" className="inline-flex items-center gap-1.5 text-xs text-ink/40 hover:text-ink transition mb-6">
        <FiArrowLeft size={12} /> Volver al inicio
      </Link>

      <h2 className="font-display text-2xl text-ink mb-1">Crear cuenta</h2>
      <p className="text-sm text-ink/50 mb-6">Elige el tipo de cuenta que necesitas.</p>

      <div className="mb-6 grid grid-cols-2 gap-2 rounded-lg bg-ink/5 p-1">
        <button
          type="button"
          onClick={() => setRole('cliente')}
          className={`rounded-md py-2 text-sm font-semibold font-body transition ${role === 'cliente' ? 'bg-white text-ink shadow-sm' : 'text-ink/50'}`}
        >
          Soy cliente
        </button>
        <button
          type="button"
          onClick={() => setRole('admin')}
          className={`rounded-md py-2 text-sm font-semibold font-body transition ${role === 'admin' ? 'bg-white text-ink shadow-sm' : 'text-ink/50'}`}
        >
          Tengo un negocio
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex items-center gap-4 mb-2">
          <div className="relative">
            <Avatar src={photoPreview} name={role === 'admin' ? (form.business_name || form.name) : form.name} size={56} />
            <label className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-ink text-cream cursor-pointer hover:bg-ink-soft transition">
              <FiCamera size={12} />
              <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={handlePhotoChange} />
            </label>
          </div>
          <p className="text-xs text-ink/40 font-body">{role === 'admin' ? 'Logo del negocio' : 'Foto de perfil'} (opcional) · JPG, PNG o WEBP · máx 4MB</p>
        </div>

        <Input label="Nombre completo" name="name" icon={<FiUser size={16} />} value={form.name} onChange={update('name')} error={errors.name?.[0]} required />

        {role === 'admin' && (
          <Input label="Nombre del negocio" name="business_name" icon={<FiBriefcase size={16} />} value={form.business_name} onChange={update('business_name')} error={errors.business_name?.[0]} placeholder="Ej: Barbería El Estilo" required />
        )}

        <Input label="Correo electrónico" type="email" name="email" icon={<FiMail size={16} />} value={form.email} onChange={update('email')} error={errors.email?.[0]} required />
        <Input label="Teléfono" type="tel" name="phone" icon={<FiPhone size={16} />} value={form.phone} onChange={update('phone')} error={errors.phone?.[0]} />
        <Input label="Contraseña" type="password" name="password" icon={<FiLock size={16} />} value={form.password} onChange={update('password')} error={errors.password?.[0]} required />
        <Input label="Confirmar contraseña" type="password" name="password_confirmation" icon={<FiLock size={16} />} value={form.password_confirmation} onChange={update('password_confirmation')} required />

        <Button type="submit" loading={loading}>
          {role === 'admin' ? 'Crear negocio' : 'Crear cuenta'}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-ink/50">
        ¿Ya tienes cuenta?{' '}
        <Link to="/login" className="font-semibold text-ink hover:text-brass transition">Inicia sesión</Link>
      </p>
    </AuthLayout>
  );
}