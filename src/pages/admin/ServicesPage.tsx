import { useEffect, useState } from 'react';
import { FiPlus, FiTag } from 'react-icons/fi';
import { isAxiosError } from 'axios';
import { servicesApi, categoriesApi } from '../../api/services';
import { ServiceCard } from '../../components/services/ServiceCard';
import { ServiceFormDrawer } from '../../components/services/ServiceFormDrawer';
import { CategoryManagerDrawer } from '../../components/services/CategoryManagerDrawer';
import { alerts } from '../../lib/alerts';
import type { Service, ServiceCategory, ApiError } from '../../types';

export function ServicesPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState<number | 'all'>('all');

  const [formOpen, setFormOpen] = useState(false);
  const [categoryManagerOpen, setCategoryManagerOpen] = useState(false);
  const [editingService, setEditingService] = useState<Service | null>(null);

  function loadAll() {
    setLoading(true);
    Promise.all([servicesApi.list(), categoriesApi.list()])
      .then(([servicesRes, categoriesRes]) => {
        setServices(servicesRes.data);
        setCategories(categoriesRes.data);
      })
      .catch(() => alerts.error('No pudimos cargar los servicios.'))
      .finally(() => setLoading(false));
  }

  useEffect(loadAll, []);

  function openCreate() {
    setEditingService(null);
    setFormOpen(true);
  }

  function openEdit(service: Service) {
    setEditingService(service);
    setFormOpen(true);
  }

  async function handleDelete(service: Service) {
    const confirmed = await alerts.confirm(`Se eliminará "${service.name}".`, 'Sí, eliminar');
    if (!confirmed) return;

    try {
      await servicesApi.remove(service.id);
      alerts.success('Servicio eliminado.');
      loadAll();
    } catch (err) {
      if (isAxiosError<ApiError>(err) && err.response?.status === 409) {
        alerts.error(err.response.data.message);
      } else {
        alerts.error('No pudimos eliminar el servicio.');
      }
    }
  }

  const filteredServices = activeCategory === 'all'
    ? services
    : services.filter((s) => s.service_category_id === activeCategory);

  return (
    <div className="p-8">
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="font-display text-2xl text-ink">Servicios</h1>
          <p className="text-sm text-ink/50 font-body mt-1">Gestiona el catálogo que tus clientes pueden reservar.</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setCategoryManagerOpen(true)} className="flex items-center gap-1.5 rounded-lg border border-ink/15 px-3.5 py-2 text-sm font-medium font-body text-ink hover:bg-ink/5 transition">
            <FiTag size={14} /> Categorías
          </button>
          <button onClick={openCreate} className="flex items-center gap-1.5 rounded-lg bg-ink px-4 py-2 text-sm font-semibold font-body text-cream hover:bg-ink-soft transition">
            <FiPlus size={16} /> Nuevo servicio
          </button>
        </div>
      </div>

      {categories.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-6">
          <button onClick={() => setActiveCategory('all')} className={`rounded-full px-3.5 py-1.5 text-xs font-medium font-body transition border ${activeCategory === 'all' ? 'bg-ink text-cream border-ink' : 'bg-white text-ink/60 border-ink/15 hover:border-ink/30'}`}>
            Todos
          </button>
          {categories.map((cat) => (
            <button key={cat.id} onClick={() => setActiveCategory(cat.id)} className={`rounded-full px-3.5 py-1.5 text-xs font-medium font-body transition border ${activeCategory === cat.id ? 'bg-ink text-cream border-ink' : 'bg-white text-ink/60 border-ink/15 hover:border-ink/30'}`}>
              {cat.name}
            </button>
          ))}
        </div>
      )}

      {loading ? (
        <p className="text-sm text-ink/40 font-body">Cargando servicios...</p>
      ) : filteredServices.length === 0 ? (
        <div className="rounded-xl border border-dashed border-ink/15 py-16 text-center">
          <p className="text-sm text-ink/40 font-body mb-3">
            {services.length === 0 ? 'Aún no tienes servicios creados.' : 'No hay servicios en esta categoría.'}
          </p>
          {services.length === 0 && (
            <button onClick={openCreate} className="text-sm font-semibold text-brass hover:underline font-body">
              Crea el primero
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredServices.map((service) => (
            <ServiceCard key={service.id} service={service} onEdit={() => openEdit(service)} onDelete={() => handleDelete(service)} />
          ))}
        </div>
      )}

      <ServiceFormDrawer open={formOpen} onClose={() => setFormOpen(false)} service={editingService} categories={categories} onSaved={loadAll} onManageCategories={() => setCategoryManagerOpen(true)} />
      <CategoryManagerDrawer open={categoryManagerOpen} onClose={() => setCategoryManagerOpen(false)} onChange={loadAll} />
    </div>
  );
}