import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiMail, FiLock, FiArrowLeft } from 'react-icons/fi';
import { isAxiosError } from 'axios';
import { AuthLayout } from '../../components/auth/AuthLayout';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { useAuth } from '../../context/AuthContext';
import { alerts } from '../../lib/alerts';
import type { ApiError } from '../../types';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);

    try {
      const user = await login(email, password);
      navigate(user.role === 'admin' ? '/admin' : '/app', { replace: true });
    } catch (err) {
      if (isAxiosError<ApiError>(err)) {
        const status = err.response?.status;
        const message = status === 429
          ? 'Demasiados intentos. Espera un minuto antes de volver a intentar.'
          : err.response?.data?.message ?? 'No pudimos iniciar tu sesión.';
        alerts.error(message);
      } else {
        alerts.error('No pudimos conectar con el servidor.');
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout
      eyebrow="Bienvenido de nuevo"
      title="Tu agenda, siempre a tiempo."
      subtitle="Gestiona citas, clientes y disponibilidad en tiempo real, sin choques de horario."
    >
      <Link to="/" className="inline-flex items-center gap-1.5 text-xs text-ink/40 hover:text-ink transition mb-6">
        <FiArrowLeft size={12} /> Volver al inicio
      </Link>

      <h2 className="font-display text-2xl text-ink mb-1">Inicia sesión</h2>
      <p className="text-sm text-ink/50 mb-6">Ingresa tus datos para continuar.</p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Correo electrónico"
          type="email"
          name="email"
          icon={<FiMail size={16} />}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="tucorreo@ejemplo.com"
          required
        />
        <Input
          label="Contraseña"
          type="password"
          name="password"
          icon={<FiLock size={16} />}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
          required
        />

        <div className="flex justify-end">
          <Link to="/olvide-password" className="text-xs text-ink/50 hover:text-brass transition">
            ¿Olvidaste tu contraseña?
          </Link>
        </div>

        <Button type="submit" loading={loading}>Iniciar sesión</Button>
      </form>

      <p className="mt-6 text-center text-sm text-ink/50">
        ¿No tienes cuenta?{' '}
        <Link to="/registro" className="font-semibold text-ink hover:text-brass transition">
          Regístrate
        </Link>
      </p>
    </AuthLayout>
  );
}