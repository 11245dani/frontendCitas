import { useEffect, useState } from 'react';
import { FiArrowLeft, FiArrowRight, FiCheck, FiMapPin, FiSearch, FiMoon, FiClock } from 'react-icons/fi';
import { isAxiosError } from 'axios';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { StepIndicator } from '../../components/booking/StepIndicator';
import { Textarea } from '../../components/ui/Textarea';
import { Button } from '../../components/ui/Button';
import { Avatar } from '../../components/ui/Avatar';
import { WorkerSelectCard } from '../../components/booking/WorkerSelectCard';
import { BookingServiceCard } from '../../components/booking/BookingServiceCard';
import { FavoriteButton } from '../../components/ui/FavoriteButton';
import { publicApi } from '../../api/public';
import { appointmentsApi } from '../../api/appointments';
import { waitlistApi } from '../../api/waitlist';
import { alerts } from '../../lib/alerts';
import { formatCurrency, formatDate } from '../../lib/format';
import type { BusinessSummary, Service, PublicWorker, AvailabilitySlot, AvailabilityReason, Promotion, ApiError } from '../../types';
import { todayISO } from '../../lib/date';

export function BookAppointmentPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [step, setStep] = useState(0);

  const [businesses, setBusinesses] = useState<BusinessSummary[]>([]);
  const [loadingBusinesses, setLoadingBusinesses] = useState(true);
  const [business, setBusiness] = useState<BusinessSummary | null>(null);

  const [services, setServices] = useState<Service[]>([]);
  const [loadingServices, setLoadingServices] = useState(false);
  const [service, setService] = useState<Service | null>(null);
  const [promotions, setPromotions] = useState<Promotion[]>([]);

  const [workers, setWorkers] = useState<PublicWorker[]>([]);
  const [loadingWorkers, setLoadingWorkers] = useState(false);
  const [worker, setWorker] = useState<PublicWorker | null>(null);

  const [date, setDate] = useState(todayISO());
  const [slots, setSlots] = useState<AvailabilitySlot[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [slot, setSlot] = useState<AvailabilitySlot | null>(null);

  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const [businessSearch, setBusinessSearch] = useState('');
  const [serviceSearch, setServiceSearch] = useState('');

  const [joiningWaitlist, setJoiningWaitlist] = useState(false);
  const [waitlistJoined, setWaitlistJoined] = useState(false);
  const [slotsReason, setSlotsReason] = useState<AvailabilityReason>(null);
  const [reasonDetail, setReasonDetail] = useState<string | null>(null);
  const [waitForAnyWorker, setWaitForAnyWorker] = useState(false);
  const [pendingWorkerId, setPendingWorkerId] = useState<number | null>(null);

  const filteredBusinesses = businesses.filter((b) => b.name.toLowerCase().includes(businessSearch.toLowerCase()));
  const filteredServices = services.filter((s) => s.name.toLowerCase().includes(serviceSearch.toLowerCase()));

useEffect(() => {
    publicApi.businesses()
      .then((res) => setBusinesses(res.data))
      .catch(() => alerts.error('No pudimos cargar los negocios.'))
      .finally(() => setLoadingBusinesses(false));
  }, []);

  // Carga disponibilidad con datos explícitos (no depende del estado business/service/worker,
  // que en los flujos de pre-llenado de abajo todavía no se ha actualizado en este mismo render).
  async function fetchAndSetSlots(biz: BusinessSummary, wrk: PublicWorker, svc: Service, d: string) {
    setLoadingSlots(true);
    setSlots([]);
    setSlot(null);
    setWaitlistJoined(false);
    setSlotsReason(null);
    setReasonDetail(null);
    try {
      const res = await publicApi.availability(biz.id, wrk.id, svc.id, d);
      setSlots(res.data.slots);
      setSlotsReason(res.data.reason);
      setReasonDetail(res.data.reason_detail);
    } catch {
      alerts.error('No pudimos calcular la disponibilidad.');
    } finally {
      setLoadingSlots(false);
    }
  }

  // Pre-llenado desde "Reservar de nuevo" (Historial) — lee business_id/service_id/worker_id
  // de la URL y salta directo al paso más avanzado que pueda resolver con esos datos.
  useEffect(() => {
    if (businesses.length === 0) return;

    const businessIdParam = searchParams.get('business_id');
    if (!businessIdParam) return;

    const preselectedBusiness = businesses.find((b) => b.id === Number(businessIdParam));
    if (!preselectedBusiness) return;

    const serviceIdParam = searchParams.get('service_id');
    const workerIdParam = searchParams.get('worker_id');

    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.delete('business_id');
      next.delete('service_id');
      next.delete('worker_id');
      return next;
    }, { replace: true });

    setBusiness(preselectedBusiness);
    setLoadingServices(true);

    publicApi.services(preselectedBusiness.id)
      .then((servicesRes) => {
        setServices(servicesRes.data);

        const preselectedService = serviceIdParam ? servicesRes.data.find((s) => s.id === Number(serviceIdParam)) : null;

        if (!preselectedService) {
          if (workerIdParam) setPendingWorkerId(Number(workerIdParam));
          setStep(1);
          return;
        }

        setService(preselectedService);
        setLoadingWorkers(true);

        publicApi.workers(preselectedBusiness.id)
          .then((workersRes) => {
            setWorkers(workersRes.data);
            const preselectedWorker = workerIdParam ? workersRes.data.find((w) => w.id === Number(workerIdParam)) : null;

            if (preselectedWorker) {
              setWorker(preselectedWorker);
              setStep(3);
              fetchAndSetSlots(preselectedBusiness, preselectedWorker, preselectedService, date);
            } else {
              setStep(2);
            }
          })
          .catch(() => alerts.error('No pudimos cargar los trabajadores.'))
          .finally(() => setLoadingWorkers(false));
      })
      .catch(() => alerts.error('No pudimos cargar los servicios.'))
      .finally(() => setLoadingServices(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [businesses]);

  function chooseBusiness(b: BusinessSummary) {
    setBusiness(b);
    setService(null);
    setLoadingServices(true);
    publicApi.services(b.id)
      .then((res) => setServices(res.data))
      .catch(() => alerts.error('No pudimos cargar los servicios.'))
      .finally(() => setLoadingServices(false));
    publicApi.promotions(b.id).then((res) => setPromotions(res.data)).catch(() => setPromotions([]));
    setStep(1);
  }

  function getServiceDiscount(serviceId: number): number | undefined {
    const businessWide = promotions.find((p) => p.service_id === null);
    const specific = promotions.find((p) => p.service_id === serviceId);
    const match = specific ?? businessWide;
    return match ? parseFloat(match.discount_percentage) : undefined;
  }

  function chooseService(s: Service) {
    setService(s);
    setWorker(null);
    setStep(2);

    if (!business) return;
    setLoadingWorkers(true);
    publicApi.workers(business.id)
      .then((res) => {
        setWorkers(res.data);

        if (pendingWorkerId) {
          const match = res.data.find((w) => w.id === pendingWorkerId);
          setPendingWorkerId(null);
          if (match) {
            setWorker(match);
            setStep(3);
            fetchAndSetSlots(business, match, s, date);
          }
        }
      })
      .catch(() => alerts.error('No pudimos cargar los trabajadores.'))
      .finally(() => setLoadingWorkers(false));
  }

  function chooseWorker(w: PublicWorker) {
    setWorker(w);
    setStep(3);
    loadSlots(date, w);
  }

  function loadSlots(d: string, w: PublicWorker | null = worker) {
    if (!business || !service || !w) return;
    setLoadingSlots(true);
    setSlots([]);
    setSlot(null);
    setWaitlistJoined(false);
    setSlotsReason(null);
    setReasonDetail(null);
    publicApi.availability(business.id, w.id, service.id, d)
      .then((res) => {
        setSlots(res.data.slots);
        setSlotsReason(res.data.reason);
        setReasonDetail(res.data.reason_detail);
      })
      .catch(() => alerts.error('No pudimos calcular la disponibilidad.'))
      .finally(() => setLoadingSlots(false));
  }

  function chooseSlot(s: AvailabilitySlot) {
    setSlot(s);
    setStep(4);
  }

  async function joinWaitlist() {
    if (!business || !service) return;
    setJoiningWaitlist(true);
    try {
      await waitlistApi.create({
        business_id: business.id,
        service_id: service.id,
        preferred_date: date,
        worker_id: waitForAnyWorker ? undefined : worker?.id,
      });
      setWaitlistJoined(true);
    } catch {
      alerts.error('No pudimos anotarte en la lista de espera.');
    } finally {
      setJoiningWaitlist(false);
    }
  }

  async function confirm() {
    if (!business || !worker || !service || !slot) return;
    setSubmitting(true);
    try {
      await appointmentsApi.create({
        business_id: business.id,
        worker_id: worker.id,
        service_id: service.id,
        date,
        start_time: slot.start_time,
        notes: notes || undefined,
      });
      setDone(true);
    } catch (err) {
      if (isAxiosError<ApiError>(err) && err.response?.status === 409) {
        alerts.error(err.response.data.message);
        loadSlots(date);
        setStep(3);
      } else {
        alerts.error('No pudimos reservar la cita. Intenta de nuevo.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  function resetWizard() {
    setDone(false);
    setStep(0);
    setBusiness(null);
    setService(null);
    setWorker(null);
    setSlot(null);
    setNotes('');
    setWaitlistJoined(false);
    setSlotsReason(null);
    setReasonDetail(null);
  }
  

  if (done) {
    return (
      <div className="p-8 max-w-lg mx-auto text-center py-24">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-teal/10 text-teal">
          <FiCheck size={24} />
        </div>
        <h1 className="font-display text-2xl text-ink mb-2">¡Cita reservada!</h1>
        <p className="text-sm text-ink/50 font-body mb-6">Te enviamos la confirmación por correo. Puedes verla en "Mis citas".</p>
        <div className="flex flex-col sm:flex-row gap-2 justify-center">
          <Button onClick={resetWizard}>Reservar otra cita</Button>
          <Button variant="outline" onClick={() => navigate('/app/citas')}>Ver mis citas</Button>
        </div>
      </div>
    );
  }
  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="font-display text-2xl text-ink">Reservar cita</h1>
        <p className="text-sm text-ink/50 font-body mt-1">Elige negocio, servicio, trabajador, fecha y hora.</p>
      </div>

      <StepIndicator current={step} />

      {step === 0 && (
        <div>
          <div className="relative mb-4">
            <FiSearch size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink/30" />
            <input
              type="text"
              value={businessSearch}
              onChange={(e) => setBusinessSearch(e.target.value)}
              placeholder="Buscar negocio..."
              className="w-full rounded-lg border border-ink/15 bg-white pl-9 pr-3 py-2.5 text-sm font-body focus:outline-none focus:ring-2 focus:ring-brass/40 focus:border-brass"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {loadingBusinesses ? (
              <p className="text-sm text-ink/40 font-body">Cargando negocios...</p>
            ) : filteredBusinesses.length === 0 ? (
              <p className="text-sm text-ink/40 font-body">
                {businesses.length === 0 ? 'Aún no hay negocios disponibles.' : 'No encontramos negocios con ese nombre.'}
              </p>
              ) : filteredBusinesses.map((b) => (
              <div key={b.id} className="relative rounded-xl border border-ink/10 bg-white hover:border-brass transition">
                <button onClick={() => chooseBusiness(b)} className="w-full flex items-center gap-3 p-4 pr-11 text-left">
                  <Avatar src={b.logo} name={b.name} size={44} />
                  <div className="min-w-0">
                    <p className="font-display text-sm text-ink truncate">{b.name}</p>
                    {b.address && <p className="flex items-center gap-1 text-xs text-ink/40 font-body truncate mt-0.5"><FiMapPin size={11} /> {b.address}</p>}
                  </div>
                </button>
                <FavoriteButton type="business" id={b.id} className="absolute top-2 right-2" />
              </div>
            ))}
          </div>
        </div>
      )}

      {step === 1 && business && (
        <div>
          <button onClick={() => setStep(0)} className="flex items-center gap-1.5 text-xs text-ink/50 hover:text-brass transition mb-4 font-body"><FiArrowLeft size={12} /> {business.name}</button>

          <div className="relative mb-4">
            <FiSearch size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink/30" />
            <input
              type="text"
              value={serviceSearch}
              onChange={(e) => setServiceSearch(e.target.value)}
              placeholder="Buscar servicio..."
              className="w-full rounded-lg border border-ink/15 bg-white pl-9 pr-3 py-2.5 text-sm font-body focus:outline-none focus:ring-2 focus:ring-brass/40 focus:border-brass"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {loadingServices ? (
              <p className="text-sm text-ink/40 font-body">Cargando servicios...</p>
            ) : filteredServices.length === 0 ? (
              <p className="text-sm text-ink/40 font-body">
                {services.length === 0 ? 'Este negocio aún no tiene servicios disponibles.' : 'No encontramos servicios con ese nombre.'}
              </p>
             ) : filteredServices.map((s) => (
              <BookingServiceCard key={s.id} service={s} discountPercentage={getServiceDiscount(s.id)} onSelect={() => chooseService(s)} />
            ))}
          </div>
        </div>
      )}

      {step === 2 && service && (
        <div>
          <button onClick={() => setStep(1)} className="flex items-center gap-1.5 text-xs text-ink/50 hover:text-brass transition mb-4 font-body"><FiArrowLeft size={12} /> {service.name}</button>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {loadingWorkers ? (
              <p className="text-sm text-ink/40 font-body">Cargando trabajadores...</p>
            ) : workers.length === 0 ? (
              <p className="text-sm text-ink/40 font-body">Este negocio aún no tiene trabajadores disponibles.</p>
            ) : workers.map((w) => (
              <WorkerSelectCard key={w.id} worker={w} onSelect={() => chooseWorker(w)} />
            ))}
          </div>
        </div>
      )}

      {step === 3 && worker && (
        <div>
          <button onClick={() => setStep(2)} className="flex items-center gap-1.5 text-xs text-ink/50 hover:text-brass transition mb-4 font-body"><FiArrowLeft size={12} /> {worker.name}</button>

          <input
            type="date"
            min={todayISO()}
            value={date}
            onChange={(e) => { setDate(e.target.value); loadSlots(e.target.value); }}
            className="rounded-lg border border-ink/15 bg-white px-3 py-2.5 text-sm font-mono mb-4 focus:outline-none focus:ring-2 focus:ring-brass/40 focus:border-brass"
          />

{loadingSlots ? (
            <p className="text-sm text-ink/40 font-body">Calculando disponibilidad...</p>
          ) : slots.length === 0 ? (
            <div className="rounded-xl border border-dashed border-ink/15 p-6 text-center max-w-lg mx-auto">
              {slotsReason === 'closed_day' && (
                <>
                  <FiMoon size={20} className="mx-auto mb-2 text-ink/25" />
                  <p className="text-sm text-ink/50 font-body">{business?.name ?? 'El negocio'} no abre este día. Elige otra fecha.</p>
                </>
              )}
              {slotsReason === 'closed_date' && (
                <>
                  <FiMoon size={20} className="mx-auto mb-2 text-ink/25" />
                  <p className="text-sm text-ink/50 font-body">
                    {business?.name ?? 'El negocio'} está cerrado{reasonDetail ? ` por "${reasonDetail}"` : ' este día'}. Elige otra fecha.
                  </p>
                </>
              )}
              {slotsReason === 'past_hours' && (
                <>
                  <FiClock size={20} className="mx-auto mb-2 text-ink/25" />
                  <p className="text-sm text-ink/50 font-body">{business?.name ?? 'El negocio'} ya cerró por hoy. Elige otra fecha para ver disponibilidad.</p>
                </>
              )}
              {slotsReason === 'fully_booked' && (
                waitlistJoined ? (
                  <p className="text-sm text-teal font-body">Te anotamos en la lista de espera para este día. Te avisaremos por correo si se libera un cupo.</p>
                ) : (
                  <>
                    <p className="text-sm text-ink/50 font-body mb-3">{worker.name} no tiene horarios disponibles este día.</p>
                    <label className="flex items-center justify-center gap-2 mb-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={waitForAnyWorker}
                        onChange={(e) => setWaitForAnyWorker(e.target.checked)}
                        className="rounded border-ink/30 text-brass focus:ring-brass/40"
                      />
                      <span className="text-xs text-ink/60 font-body">Avisarme si cualquier otro trabajador libera un cupo (no solo {worker.name})</span>
                    </label>
                    <Button variant="outline" onClick={joinWaitlist} loading={joiningWaitlist}>
                      Unirme a la lista de espera
                    </Button>
                  </>
                )
              )}
            </div>
          ) : (
            <div className="flex flex-wrap gap-2">
              {slots.map((s) => (
                <button key={s.start_time} onClick={() => chooseSlot(s)} className="rounded-lg border border-ink/15 bg-white px-3.5 py-2 text-sm font-mono text-ink hover:border-brass hover:bg-brass/5 transition">
                  {s.start_time}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {step === 4 && business && worker && service && slot && (
        <div>
          <button onClick={() => setStep(3)} className="flex items-center gap-1.5 text-xs text-ink/50 hover:text-brass transition mb-4 font-body"><FiArrowLeft size={12} /> Cambiar horario</button>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="rounded-xl border border-ink/10 bg-white p-5 space-y-2 h-fit">
              <div className="flex justify-between text-sm font-body"><span className="text-ink/50">Negocio</span><span className="text-ink font-medium">{business.name}</span></div>
              <div className="flex justify-between text-sm font-body"><span className="text-ink/50">Trabajador</span><span className="text-ink font-medium">{worker.name}</span></div>
              <div className="flex justify-between text-sm font-body"><span className="text-ink/50">Servicio</span><span className="text-ink font-medium">{service.name}</span></div>
              <div className="flex justify-between text-sm font-body"><span className="text-ink/50">Fecha</span><span className="text-ink font-medium">{formatDate(date)}</span></div>
              <div className="flex justify-between text-sm font-body"><span className="text-ink/50">Hora</span><span className="text-ink font-mono font-medium">{slot.start_time} – {slot.end_time}</span></div>
            {getServiceDiscount(service.id) ? (
              <div className="pt-2 border-t border-ink/10 space-y-1">
                <div className="flex justify-between text-xs font-body"><span className="text-ink/40">Precio original</span><span className="text-ink/40 font-mono line-through">{formatCurrency(service.price)}</span></div>
                <div className="flex justify-between text-sm font-body"><span className="text-brass font-medium">Con {getServiceDiscount(service.id)}% de descuento</span><span className="text-brass font-mono font-bold">{formatCurrency(parseFloat(service.price) * (1 - getServiceDiscount(service.id)! / 100))}</span></div>
              </div>
            ) : (
              <div className="flex justify-between text-sm font-body pt-2 border-t border-ink/10"><span className="text-ink/50">Precio</span><span className="text-ink font-mono font-semibold">{formatCurrency(service.price)}</span></div>
            )}
          </div>
            <div>
              <Textarea label="Notas para el negocio (opcional)" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Ej: primera visita, alguna preferencia..." />
              <div className="mt-4">
                <Button onClick={confirm} loading={submitting}>
                  <span className="flex items-center justify-center gap-2">Confirmar reserva <FiArrowRight size={14} /></span>
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}