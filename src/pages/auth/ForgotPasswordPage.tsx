import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { FiMail, FiArrowLeft } from 'react-icons/fi';
import { isAxiosError } from 'axios';
import { AuthLayout } from '../../components/auth/AuthLayout';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { authApi } from '../../api/auth';
import { alerts } from '../../lib/alerts';

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);

    try {
      await authApi.forgotPassword(email);
      setSent(true);
    } catch (err) {
      if (isAxiosError(err) && err.response?.status === 429) {
        alerts.error('Demasiadas solicitudes. Espera unos minutos antes de volver a intentar.');
      } else {
        // El backend responde el mismo mensaje exista o no el correo (anti-enumeración),
        // así que cualquier otro caso también se trata como éxito genérico.
        setSent(true);
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout
      eyebrow="Recupera el acceso"
      title="Te ayudamos a volver a entrar."
      subtitle="Te enviaremos un enlace seguro a tu correo para elegir una nueva contraseña."
    >
      <Link to="/login" className="inline-flex items-center gap-1.5 text-xs text-ink/50 hover:text-brass transition mb-6">
        <FiArrowLeft size={14} /> Volver a iniciar sesión
      </Link>

      {sent ? (
        <div className="rounded-lg border border-teal/30 bg-teal/5 p-4">
          <h2 className="font-display text-xl text-ink mb-2">Revisa tu correo</h2>
          <p className="text-sm text-ink/60 leading-relaxed">
            Si <strong>{email}</strong> está registrado, te enviamos un enlace para restablecer tu contraseña.
            Revisa también la carpeta de spam.
          </p>
        </div>
      ) : (
        <>
          <h2 className="font-display text-2xl text-ink mb-1">¿Olvidaste tu contraseña?</h2>
          <p className="text-sm text-ink/50 mb-6">Ingresa tu correo y te enviamos las instrucciones.</p>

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
            <Button type="submit" loading={loading}>Enviar enlace</Button>
          </form>
        </>
      )}
    </AuthLayout>
  );
}