import { FiArrowUp, FiArrowDown, FiMinus } from 'react-icons/fi';

export function TrendBadge({ value }: { value: number | null }) {
  if (value === null) {
    return <span className="text-xs text-ink/30 font-mono">Sin datos del mes anterior</span>;
  }
  if (value === 0) {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-mono text-ink/40">
        <FiMinus size={11} /> 0% vs. mes anterior
      </span>
    );
  }
  const isPositive = value > 0;
  return (
    <span className={`inline-flex items-center gap-1 text-xs font-mono ${isPositive ? 'text-teal' : 'text-red-400'}`}>
      {isPositive ? <FiArrowUp size={11} /> : <FiArrowDown size={11} />}
      {Math.abs(value)}% vs. mes anterior
    </span>
  );
}