import type { IconType } from 'react-icons';

export function ClientStatCard({ icon: Icon, label, value, color = 'text-ink' }: {
  icon: IconType;
  label: string;
  value: string | number;
  color?: string;
}) {
  return (
    <div className="rounded-xl border border-ink/10 bg-white p-4">
      <Icon size={16} className={`${color} mb-2`} />
      <p className={`text-xl font-display ${color}`}>{value}</p>
      <p className="text-xs text-ink/40 font-body">{label}</p>
    </div>
  );
}