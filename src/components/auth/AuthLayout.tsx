import type { ReactNode } from 'react';

const SLOTS = [1, 0, 1, 1, 0, 0, 1, 0, 0, 1, 1, 0, 0, 0, 1, 1, 0, 1, 0, 0, 1, 0, 1, 0];

export function AuthLayout({ children, eyebrow, title, subtitle }: {
  children: ReactNode;
  eyebrow: string;
  title: string;
  subtitle: string;
}) {
  return (
    <div className="min-h-screen flex font-body bg-cream">
      {/* Panel de marca — oculto en mobile */}
      <div className="hidden md:flex md:w-[44%] lg:w-[40%] relative flex-col justify-between bg-ink text-cream px-10 py-12 overflow-hidden">
        <span className="font-mono text-xs tracking-[0.2em] text-brass uppercase">Agenda</span>

        <div className="max-w-sm">
          <span className="font-mono text-xs tracking-[0.2em] text-brass/80 uppercase">{eyebrow}</span>
          <h1 className="mt-3 font-display text-4xl leading-tight text-cream">{title}</h1>
          <p className="mt-4 text-sm text-cream/60 leading-relaxed">{subtitle}</p>
        </div>

        <div className="grid grid-cols-6 gap-2 max-w-xs">
          {SLOTS.map((filled, i) => (
            <div
              key={i}
              style={{ animationDelay: `${i * 35}ms` }}
              className={`h-6 rounded-[4px] opacity-0 motion-safe:animate-[fadeIn_0.5s_ease-out_forwards] motion-reduce:opacity-100 ${
                filled ? 'bg-brass' : 'bg-cream/10'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Panel de formulario */}
      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">
          <div className="mb-8 md:hidden">
            <span className="font-mono text-xs tracking-[0.2em] text-brass uppercase">Agenda</span>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}