import { useState } from 'react';
import { WeeklyHoursCard } from '../../components/schedule/WeeklyHoursCard';
import { BreaksSection } from '../../components/schedule/BreaksSection';
import { BlockedDatesSection } from '../../components/schedule/BlockedDatesSection';
import { AvailabilityPreview } from '../../components/schedule/AvailabilityPreview';

export function SchedulePage() {
  const [refreshKey, setRefreshKey] = useState(0);
  const bump = () => setRefreshKey((k) => k + 1);

  return (
    <div className="p-8 max-w-3xl">
      <div className="mb-8">
        <h1 className="font-display text-2xl text-ink">Horarios</h1>
        <p className="text-sm text-ink/50 font-body mt-1">
          Configura cuándo tu negocio está disponible para citas. Esto es lo que activa que tus servicios sean reservables.
        </p>
      </div>

      <div className="space-y-6">
        <WeeklyHoursCard onSaved={bump} />
        <BreaksSection onSaved={bump} />
        <BlockedDatesSection onSaved={bump} />
        <AvailabilityPreview refreshKey={refreshKey} />
      </div>
    </div>
  );
}