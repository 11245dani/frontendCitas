import { Link } from 'react-router-dom';
import { FiClock, FiBell, FiShield, FiHeart, FiSearch, FiUserPlus, FiCheckCircle, FiMail } from 'react-icons/fi';
import { PublicSiteHeader } from '../../components/public/PublicSiteHeader';

const VALUE_PROPS = [
  { icon: FiClock, title: 'Reserva en segundos', text: 'Sin llamadas ni filas de espera. Elige el horario que te sirva, desde tu celular.' },
  { icon: FiBell, title: 'Recordatorios automáticos', text: 'Te avisamos antes de tu cita, así nunca se te olvida.' },
  { icon: FiShield, title: 'Reseñas verificadas', text: 'Solo clientes que realmente asistieron pueden calificar — información real, no falsa.' },
  { icon: FiHeart, title: 'Para cualquier tamaño de negocio', text: 'Desde un profesional independiente hasta un equipo completo de trabajadores.' },
];

const STEPS = [
  { number: '01', title: 'Elige un negocio', text: 'Explora entre profesionales y negocios disponibles.' },
  { number: '02', title: 'Elige servicio y horario', text: 'Mira la disponibilidad real, en el momento, sin intermediarios.' },
  { number: '03', title: 'Confirma tu cita', text: 'Recibe confirmación al instante y recordatorios antes de tu visita.' },
];

export function PlatformLandingPage() {
  return (
    <div className="bg-cream">
      <PublicSiteHeader />

      <section className="px-6 py-24 sm:py-32" style={{ backgroundColor: '#14161A' }}>
        <div className="max-w-3xl mx-auto text-center">
          <p className="text-xs font-mono uppercase tracking-[0.2em] text-brass mb-4 animate-fade-in-up">Reservas de citas, sin fricción</p>
          <h1 className="font-display text-4xl sm:text-6xl text-cream mb-6 animate-fade-in-up" style={{ animationDelay: '60ms' }}>
            Reserva tu cita en el momento, sin complicaciones
          </h1>
          <p className="text-base text-cream/60 font-body max-w-xl mx-auto mb-10 animate-fade-in-up" style={{ animationDelay: '120ms' }}>
            Encuentra negocios y profesionales, mira su disponibilidad real, y reserva en segundos — o gestiona tu propio negocio desde un solo lugar.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 animate-fade-in-up" style={{ animationDelay: '180ms' }}>
            <Link to="/explorar" className="flex items-center gap-2 rounded-xl bg-brass text-ink px-6 py-3.5 text-sm font-semibold font-body hover:-translate-y-0.5 transition shadow-lg">
              <FiSearch size={15} /> Explorar negocios
            </Link>
            <Link to="/registro" className="flex items-center gap-2 rounded-xl border border-cream/20 text-cream px-6 py-3.5 text-sm font-semibold font-body hover:bg-cream/5 transition">
              <FiUserPlus size={15} /> Registra tu negocio
            </Link>
          </div>
        </div>
      </section>

      <section className="px-6 py-20">
        <div className="max-w-5xl mx-auto">
          <h2 className="font-display text-2xl sm:text-3xl text-ink text-center mb-2">¿Por qué elegirnos?</h2>
          <p className="text-sm text-ink/50 font-body text-center mb-12 max-w-lg mx-auto">Todo lo que necesitas para reservar o gestionar citas, en un solo lugar.</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {VALUE_PROPS.map(({ icon: Icon, title, text }, i) => (
              <div key={title} className="rounded-xl border border-ink/10 bg-white p-5 animate-fade-in-up" style={{ animationDelay: `${i * 80}ms` }}>
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brass/15 text-brass mb-4">
                  <Icon size={17} />
                </div>
                <p className="font-display text-sm text-ink mb-1.5">{title}</p>
                <p className="text-xs text-ink/50 font-body">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="px-6 py-20 bg-white/60">
        <div className="max-w-4xl mx-auto">
          <h2 className="font-display text-2xl sm:text-3xl text-ink text-center mb-12">Cómo funciona</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
            {STEPS.map(({ number, title, text }, i) => (
              <div key={number} className="text-center animate-fade-in-up" style={{ animationDelay: `${i * 100}ms` }}>
                <p className="font-display text-4xl text-brass/40 mb-3">{number}</p>
                <p className="font-display text-base text-ink mb-2">{title}</p>
                <p className="text-xs text-ink/50 font-body">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="px-6 py-20">
        <div className="max-w-3xl mx-auto text-center">
          <FiCheckCircle size={26} className="mx-auto mb-4 text-teal" />
          <h2 className="font-display text-2xl sm:text-3xl text-ink mb-4">¿Tienes un negocio de servicios?</h2>
          <p className="text-sm text-ink/50 font-body mb-8 max-w-lg mx-auto">
            Gestiona tu agenda, tu equipo, tus servicios y tus clientes desde un solo panel — sin importar si trabajas solo o con todo un equipo.
          </p>
          <Link to="/registro" className="inline-flex items-center gap-2 rounded-xl bg-ink text-cream px-6 py-3.5 text-sm font-semibold font-body hover:bg-ink-soft transition">
            <FiUserPlus size={15} /> Crear cuenta de negocio
          </Link>
        </div>
      </section>

      <section className="px-6 py-16" style={{ backgroundColor: '#14161A' }}>
        <div className="max-w-3xl mx-auto text-center">
          <FiMail size={22} className="mx-auto mb-3 text-brass" />
          <p className="font-display text-lg text-cream mb-2">¿Necesitas ayuda?</p>
          <p className="text-xs text-cream/50 font-body">Escríbenos y te ayudamos con cualquier duda sobre tu cuenta o tus reservas.</p>
        </div>
      </section>

      <footer className="border-t border-ink/10 py-8 text-center">
        <p className="text-xs text-ink/30 font-body">Agenda de Citas · Plataforma de gestión y reserva de citas</p>
      </footer>
    </div>
  );
}