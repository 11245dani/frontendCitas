import { useEffect, useState, type CSSProperties } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { publicApi } from '../../api/public';
import { useAuth } from '../../context/AuthContext';
import { PublicNav } from '../../components/public/PublicNav';
import { PublicHero } from '../../components/public/PublicHero';
import { PublicSection } from '../../components/public/PublicSection';
import { PublicServices } from '../../components/public/PublicServices';
import { PublicWorkers } from '../../components/public/PublicWorkers';
import { PublicGallery } from '../../components/public/PublicGallery';
import { PublicReviews } from '../../components/public/PublicReviews';
import { PublicHours } from '../../components/public/PublicHours';

import type { PublicBusinessProfile, Service, PublicWorker, Promotion, PublicGalleryAlbum, PublicReview } from '../../types';

export function PublicBusinessPage() {
  const { businessId } = useParams<{ businessId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [business, setBusiness] = useState<PublicBusinessProfile | null>(null);
  const [services, setServices] = useState<Service[]>([]);
  const [workers, setWorkers] = useState<PublicWorker[]>([]);
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [gallery, setGallery] = useState<PublicGalleryAlbum[]>([]);
  const [reviews, setReviews] = useState<PublicReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!businessId) return;
    const id = Number(businessId);
    setLoading(true);

    Promise.all([
      publicApi.show(id),
      publicApi.services(id),
      publicApi.workers(id),
      publicApi.promotions(id),
      publicApi.gallery(id),
      publicApi.reviews(id),
    ])
      .then(([b, s, w, p, g, r]) => {
        setBusiness(b.data);
        setServices(s.data);
        setWorkers(w.data);
        setPromotions(p.data);
        setGallery(g.data);
        setReviews(r.data);
      })
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [businessId]);

  function handleBook(params?: { serviceId?: number; workerId?: number }) {
    if (!business) return;
    const search = new URLSearchParams({ business_id: String(business.id) });
    if (params?.serviceId) search.set('service_id', String(params.serviceId));
    if (params?.workerId) search.set('worker_id', String(params.workerId));

    if (!user) {
      navigate(`/login?redirect=${encodeURIComponent(`/app/reservar?${search.toString()}`)}`);
      return;
    }
    navigate(`/app/reservar?${search.toString()}`);
  }

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center bg-cream"><p className="text-sm text-ink/40 font-body">Cargando...</p></div>;
  }

  if (notFound || !business) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-cream text-center px-6">
        <div>
          <p className="font-display text-2xl text-ink mb-2">No encontramos este negocio</p>
          <p className="text-sm text-ink/50 font-body">Puede que el enlace esté mal escrito o el negocio ya no exista.</p>
        </div>
      </div>
    );
  }

  const brandVars = {
    '--pub-primary': business.primary_color || '#14161A',
    '--pub-secondary': business.secondary_color || '#C9A15A',
  } as CSSProperties;

  return (
    <div style={brandVars} className="bg-cream">
      <PublicNav
        business={business}
        hasServices={services.length > 0}
        hasWorkers={workers.length > 0}
        hasGallery={gallery.some((g) => g.images.length > 0)}
        hasReviews={reviews.length > 0}
        onBook={() => handleBook()}
      />
      <PublicHero business={business} onBook={() => handleBook()} />

      <PublicSection id="servicios">
        <PublicServices services={services} promotions={promotions} onBook={(serviceId) => handleBook({ serviceId })} />
      </PublicSection>

      <PublicSection id="equipo" className="bg-white/40">
        <PublicWorkers workers={workers} onBook={(workerId) => handleBook({ workerId })} />
      </PublicSection>

      <PublicSection id="trabajos">
        <PublicGallery albums={gallery} />
      </PublicSection>

      <PublicSection id="resenas" className="bg-white/40">
        <PublicReviews reviews={reviews} />
      </PublicSection>

      <PublicSection id="horario">
        <PublicHours business={business} onBook={() => handleBook()} />
      </PublicSection>

      <footer className="border-t border-ink/10 py-8 text-center">
        <p className="text-xs text-ink/30 font-body">Página de {business.name} · Reserva tu cita en línea</p>
      </footer>
    </div>
  );
}