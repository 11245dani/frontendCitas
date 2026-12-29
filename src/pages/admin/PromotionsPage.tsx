import { useEffect, useState } from 'react';
import { FiPlus } from 'react-icons/fi';
import { promotionsApi } from '../../api/promotions';
import { servicesApi } from '../../api/services';
import { PromotionCard } from '../../components/promotions/PromotionCard';
import { PromotionFormDrawer } from '../../components/promotions/PromotionFormDrawer';
import { alerts } from '../../lib/alerts';
import type { Promotion, Service } from '../../types';

export function PromotionsPage() {
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Promotion | null>(null);

  function load() {
    setLoading(true);
    promotionsApi.list()
      .then((res) => setPromotions(res.data))
      .catch(() => alerts.error('No pudimos cargar las promociones.'))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    load();
    servicesApi.list().then((res) => setServices(res.data)).catch(() => {});
  }, []);

  function openCreate() { setEditing(null); setFormOpen(true); }
  function openEdit(p: Promotion) { setEditing(p); setFormOpen(true); }

  async function handleDelete(p: Promotion) {
    const confirmed = await alerts.confirm(`Se eliminará "${p.title}".`, 'Sí, eliminar');
    if (!confirmed) return;
    try {
      await promotionsApi.remove(p.id);
      load();
    } catch {
      alerts.error('No pudimos eliminar la promoción.');
    }
  }

  async function handleNotify(p: Promotion) {
    const confirmed = await alerts.confirm(`Se notificará por correo a tus clientes sobre "${p.title}".`, 'Sí, notificar');
    if (!confirmed) return;
    try {
      const res = await promotionsApi.notify(p.id);
      alerts.success(res.data.message);
    } catch {
      alerts.error('No pudimos enviar las notificaciones.');
    }
  }

  return (
    <div className="p-8">
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="font-display text-2xl text-ink">Promociones</h1>
          <p className="text-sm text-ink/50 font-body mt-1">Campañas de descuento para tu negocio o servicios específicos.</p>
        </div>
        <button onClick={openCreate} className="flex items-center gap-1.5 rounded-lg bg-ink px-4 py-2 text-sm font-semibold font-body text-cream hover:bg-ink-soft transition">
          <FiPlus size={16} /> Nueva promoción
        </button>
      </div>

      {loading ? (
        <p className="text-sm text-ink/40 font-body">Cargando promociones...</p>
      ) : promotions.length === 0 ? (
        <div className="rounded-xl border border-dashed border-ink/15 py-16 text-center">
          <p className="text-sm text-ink/40 font-body">Aún no tienes promociones creadas.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {promotions.map((p) => (
            <PromotionCard key={p.id} promotion={p} onEdit={() => openEdit(p)} onDelete={() => handleDelete(p)} onNotify={() => handleNotify(p)} />
          ))}
        </div>
      )}

      <PromotionFormDrawer open={formOpen} onClose={() => setFormOpen(false)} promotion={editing} services={services} onSaved={load} />
    </div>
  );
}