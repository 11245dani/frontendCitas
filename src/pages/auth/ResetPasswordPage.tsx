import { useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { FiLock } from 'react-icons/fi';
import { isAxiosError } from 'axios';
import { AuthLayout } from '../../components/auth/AuthLayout';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { authApi } from '../../api/auth';
import { alerts } from '../../lib/alerts';
import type { ApiError } from '../../types';

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get('token') ?? '';
  const email = searchParams.get('email') ?? '';

  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string[]>>({});

  if (!token || !email) {
    return (
      <AuthLayout eyebrow="Enlace inválido" title="Este enlace no es válido." subtitle="Solicita uno nuevo desde la página de recuperación.">
        <p className="text-sm text-ink/60 mb-4">El enlace está incompleto o ya fue usado.</p>
        <Link to="/olvide-password">
          <Button type="button">Solicitar nuevo enlace</Button>
        </Link>
      </AuthLayout>
    );
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setErrors({});

    try {
      await authApi.resetPassword({ token, email, password, password_confirmation: passwordConfirmation });
      alerts.success('Contraseña actualizada. Ya puedes iniciar sesión.');
      navigate('/login', { replace: true });
    } catch (err) {
      if (isAxiosError<ApiError>(err)) {
        const status = err.response?.status;
        if (status === 422) {
          setErrors(err.response?.data.errors ?? {});
        } else if (status === 400) {
          alerts.error(err.response?.data.message ?? 'El enlace expiró o no es válido. Solicita uno nuevo.');
        } else if (status === 429) {
          alerts.error('Demasiados intentos. Espera un minuto antes de volver a intentar.');
        } else {
          alerts.error('No pudimos actualizar tu contraseña. Intenta de nuevo.');
        }
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout
      eyebrow="Último paso"
      title="Elige una nueva contraseña."
      subtitle="Asegúrate de que sea una contraseña que no uses en otros sitios."
    >
      <h2 className="font-display text-2xl text-ink mb-1">Nueva contraseña</h2>
      <p className="text-sm text-ink/50 mb-6">Para {email}</p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <Input label="Nueva contraseña" type="password" name="password" icon={<FiLock size={16} />} value={password} onChange={(e) => setPassword(e.target.value)} error={errors.password?.[0]} required />
        <Input label="Confirmar contraseña" type="password" name="password_confirmation" icon={<FiLock size={16} />} value={passwordConfirmation} onChange={(e) => setPasswordConfirmation(e.target.value)} required />
        <Button type="submit" loading={loading}>Actualizar contraseña</Button>
      </form>
    </AuthLayout>
  );
}