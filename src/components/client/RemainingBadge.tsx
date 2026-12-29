import { useEffect, useState } from 'react';
import { formatRemaining } from '../../lib/countdown';

export function RemainingBadge({ date, time }: { date: string; time: string }) {
  const target = new Date(`${date}T${time}`);
  const [label, setLabel] = useState(() => formatRemaining(target));

  useEffect(() => {
    const interval = setInterval(() => setLabel(formatRemaining(target)), 30000);
    return () => clearInterval(interval);
  }, [date, time]);

  return <>{label}</>;
}