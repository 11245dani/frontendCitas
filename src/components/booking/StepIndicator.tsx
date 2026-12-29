import { FiCheck } from 'react-icons/fi';

const STEPS = ['Negocio', 'Servicio', 'Trabajador', 'Fecha y hora', 'Confirmar'];

export function StepIndicator({ current }: { current: number }) {
  return (
    <div className="flex items-center mb-8">
      {STEPS.map((label, i) => (
        <div key={label} className="flex items-center flex-1 last:flex-none">
          <div className="flex items-center gap-2">
            <div className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-mono font-medium transition ${
              i < current ? 'bg-teal text-cream' : i === current ? 'bg-ink text-cream' : 'bg-ink/10 text-ink/40'
            }`}>
              {i < current ? <FiCheck size={13} /> : i + 1}
            </div>
            <span className={`hidden sm:block text-xs font-body whitespace-nowrap ${i <= current ? 'text-ink font-medium' : 'text-ink/40'}`}>{label}</span>
          </div>
          {i < STEPS.length - 1 && <div className={`h-px flex-1 mx-3 ${i < current ? 'bg-teal' : 'bg-ink/10'}`} />}
        </div>
      ))}
    </div>
  );
}