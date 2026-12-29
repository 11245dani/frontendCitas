import { useEffect, useState } from 'react';

export function BarList({ items, valueLabel }: { items: { label: string; value: number }[]; valueLabel?: (v: number) => string }) {
  const max = Math.max(...items.map((i) => i.value), 1);
  const [animated, setAnimated] = useState(false);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setAnimated(true));
    return () => cancelAnimationFrame(frame);
  }, [items]);

  return (
    <div className="space-y-3">
      {items.map((item, i) => (
        <div key={item.label}>
          <div className="flex justify-between text-xs font-body mb-1">
            <span className="text-ink/70">{item.label}</span>
            <span className="text-ink font-mono">{valueLabel ? valueLabel(item.value) : item.value}</span>
          </div>
          <div className="h-1.5 rounded-full bg-ink/5 overflow-hidden">
            <div
              className="h-full rounded-full bg-brass transition-[width] duration-700 ease-out"
              style={{ width: animated ? `${(item.value / max) * 100}%` : '0%', transitionDelay: `${i * 60}ms` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}