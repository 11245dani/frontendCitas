import { useEffect, useState } from 'react';

const MONTH_LABELS = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];

export function MonthlyRevenueChart({ data }: { data: { mes: number; total: string }[] }) {
  const [animated, setAnimated] = useState(false);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setAnimated(true));
    return () => cancelAnimationFrame(frame);
  }, [data]);

  if (data.length === 0) {
    return <p className="text-sm text-ink/40 font-body">Aún no hay ingresos registrados.</p>;
  }

  const values = data.map((d) => parseFloat(d.total));
  const max = Math.max(...values, 1);
  const width = 560;
  const height = 160;
  const barWidth = Math.min(48, width / data.length - 12);
  const gap = (width - barWidth * data.length) / (data.length + 1);

  return (
    <div className="overflow-x-auto">
      <svg viewBox={`0 0 ${width} ${height + 30}`} className="w-full min-w-[560px] min-[560px]:min-w-0">
        {data.map((d, i) => {
          const total = parseFloat(d.total);
          const barHeight = Math.max((total / max) * height, 3);
          const x = gap + i * (barWidth + gap);
          const y = height - barHeight;
          return (
            <g key={d.mes}>
              <rect
                x={x} y={y} width={barWidth} height={barHeight} rx={4}
                className="fill-brass origin-bottom transition-transform duration-700 ease-out"
                style={{ transformBox: 'fill-box', transform: animated ? 'scaleY(1)' : 'scaleY(0)', transitionDelay: `${i * 80}ms` }}
              />
              <text x={x + barWidth / 2} y={height + 18} textAnchor="middle" className="fill-ink/40 text-[10px] font-mono">
                {MONTH_LABELS[d.mes - 1]}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}