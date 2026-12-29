import { useEffect, useState } from 'react';
import { formatCountdown } from '../../lib/countdown';

export function CountdownBadge({ date, time }: { date: string; time: string }) {
  const target = new Date(`${date}T${time}`);
  const [label, setLabel] = useState(() => formatCountdown(target));

  useEffect(() => {
    const interval = setInterval(() => setLabel(formatCountdown(target)), 30000);
    return () => clearInterval(interval);
  }, [date, time]);

  return <>{label}</>;
}