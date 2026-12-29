import { useEffect, useState } from 'react';
import { isAxiosError } from 'axios';
import { waitlistApi } from '../../api/waitlist';
import { availabilityApi } from '../../api/schedule';
import { publicApi } from '../../api/public';
import { Badge } from '../../components/ui/Badge';
import { alerts } from '../../lib/alerts';
import { formatDate } from '../../lib/format';
import type { Waitlist, AvailabilitySlot, ApiError } from '../../types';

const STATUS_LABELS: Record<string, string> = { esperando: 'Esperando', notificado: '¡Cupo disponible!', aceptado: 'Aceptado', expirado: 'Expirado' };
const STATUS_TONES: Record<string, 'neutral' | 'success' | 'danger' | 'warning'> = { esperando: 'neutral', notificado: 'warning', aceptado: 'success', expirado: 'danger' };

export function WaitlistPage() {
  const [items, setItems] = useState<Waitlist[]>([]);
  const [loading, setLoading] = useState(true);
  const [acceptingId, setAcceptingId] = useState<number | null>(null);
  const [slots, setSlots] = useState<AvailabilitySlot[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);

  function load() {
    setLoading(true);
    waitlistApi.list().then((res) => setItems(res.data)).catch(() => alerts.error('No pudimos cargar tu lista de espera.')).finally(() => setLoading(false));
  }

  useEffect(load, []);

  async function startAccepting(item: Waitlist) {
    if (!item.business?.id || !item.service?.id) return;
    setAcceptingId(item.id);
    setLoadingSlots(true);
    setSlots([]);
    try {
      // La disponibilidad ya es por trabajador — consultamos a todos los
      // visibles y mostramos la unión de horarios libres. El backend decide
      // automáticamente a cuál trabajador asignar cuando el cliente acepta.
      const workersRes = await publicApi.workers(item.business.id);
      const results = await Promise.all(
        workersRes.data.map((w) =>
          availabilityApi.check(item.business!.id, item.service!.id, item.preferred_date, w.id)
            .then((res) => res.data.slots)
            .catch(() => [] as AvailabilitySlot[])
        )
      );

      const merged = new Map<string, AvailabilitySlot>();
      results.flat().forEach((slot) => merged.set(slot.start_time, slot));

      setSlots(Array.from(merged.values()).sort((a, b) => a.start_time.localeCompare(b.start_time)));
    } catch {
      alerts.error('No pudimos calcular la disponibilidad.');
    } finally {
      setLoadingSlots(false);
    }
  }

  async function accept(id: number, startTime: string) {
    try {
      await waitlistApi.accept(id, startTime);
      alerts.success('¡Cupo aceptado y cita confirmada!');
      setAcceptingId(null);
      load();
    } catch (err) {
      alerts.error(isAxiosError<ApiError>(err) ? err.response?.data.message ?? 'Este cupo ya no está disponible.' : 'No pudimos aceptar el cupo.');
      load();
    }
  }

  async function leave(id: number) {
    const confirmed = await alerts.confirm('Saldrás de la lista de espera para este servicio.', 'Sí, salir');
    if (!confirmed) return;
    try {
      await waitlistApi.remove(id);
      load();
    } catch {
      alerts.error('No pudimos procesar tu salida de la lista.');
    }
  }

  return (
    <div className="p-8 max-w-2xl">
      <h1 className="font-display text-2xl text-ink mb-1">Lista de espera</h1>
      <p className="text-sm text-ink/50 font-body mb-6">Cuando se libere un cupo, te avisamos por correo y aquí mismo.</p>

      {loading ? (
        <p className="text-sm text-ink/40 font-body">Cargando...</p>
      ) : items.length === 0 ? (
        <p className="text-sm text-ink/40 font-body">No estás en ninguna lista de espera. Si un día está lleno al reservar, te ofreceremos anotarte ahí.</p>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <div key={item.id} className="rounded-xl border border-ink/10 bg-white p-4">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <p className="font-display text-sm text-ink">{item.service?.name}</p>
                  <p className="text-xs text-ink/50 font-body">{item.business?.name} · {formatDate(item.preferred_date)}</p>
                  <p className="text-xs text-ink/40 font-body mt-0.5">
                    {item.worker ? `Esperando a ${item.worker.name}` : 'Cualquier trabajador disponible'}
                  </p>
                </div>
                <Badge tone={STATUS_TONES[item.status]}>{STATUS_LABELS[item.status]}</Badge>
              </div>

              {item.status === 'notificado' && acceptingId !== item.id && (
                <button onClick={() => startAccepting(item)} className="text-xs font-semibold text-teal hover:underline font-body">Elegir horario y aceptar</button>
              )}

              {acceptingId === item.id && (
                <div className="mt-2 space-y-2">
                  {loadingSlots ? (
                    <p className="text-xs text-ink/40 font-body">Calculando horarios...</p>
                  ) : slots.length === 0 ? (
                    <p className="text-xs text-ink/40 font-body italic">Ya no hay horarios disponibles para este cupo.</p>
                ) : (
                    <>
                      <div className="flex flex-wrap gap-1.5">
                        {slots.map((s) => (
                          <button key={s.start_time} onClick={() => accept(item.id, s.start_time)} className="rounded-full border border-teal/40 bg-teal/5 text-teal text-xs font-mono px-2.5 py-1 hover:bg-teal/15 transition">
                            {s.start_time}
                          </button>
                        ))}
                      </div>
                      <p className="text-[11px] text-ink/30 font-body mt-1">Se te asignará el primer trabajador disponible en ese horario.</p>
                    </>
                  )}
                </div>
              )}

              {item.status === 'esperando' && (
                <button onClick={() => leave(item.id)} className="text-xs text-ink/40 hover:text-red-500 transition font-body">Salir de la lista</button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}