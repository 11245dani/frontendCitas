import { useEffect, useState } from 'react';
import { FiPlus } from 'react-icons/fi';
import { isAxiosError } from 'axios';
import { workersApi } from '../../api/workers';
import { WorkerCard } from '../../components/workers/WorkerCard';
import { WorkerFormDrawer } from '../../components/workers/WorkerFormDrawer';
import { alerts } from '../../lib/alerts';
import { useAuth } from '../../context/AuthContext';
import type { Worker, ApiError } from '../../types';

export function WorkersPage() {
  const { user } = useAuth();
  const [workers, setWorkers] = useState<Worker[]>([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [editingWorker, setEditingWorker] = useState<Worker | null>(null);

  function load() {
    setLoading(true);
    workersApi.list()
      .then((res) => setWorkers(res.data))
      .catch(() => alerts.error('No pudimos cargar los trabajadores.'))
      .finally(() => setLoading(false));
  }

  useEffect(load, []);

  function openCreate() {
    setEditingWorker(null);
    setFormOpen(true);
  }

  function openEdit(worker: Worker) {
    setEditingWorker(worker);
    setFormOpen(true);
  }

  async function handleDelete(worker: Worker) {
    const confirmed = await alerts.confirm(`Se eliminará a "${worker.name}".`, 'Sí, eliminar');
    if (!confirmed) return;

    try {
      await workersApi.remove(worker.id);
      alerts.success('Trabajador eliminado.');
      load();
    } catch (err) {
      if (isAxiosError<ApiError>(err) && (err.response?.status === 409 || err.response?.status === 422)) {
        alerts.error(err.response.data.message);
      } else {
        alerts.error('No pudimos eliminar el trabajador.');
      }
    }
  }

  return (
    <div className="p-8">
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="font-display text-2xl text-ink">Trabajadores</h1>
          <p className="text-sm text-ink/50 font-body mt-1">Quiénes atienden a tus clientes.</p>
        </div>
        <button onClick={openCreate} className="flex items-center gap-1.5 rounded-lg bg-ink px-4 py-2 text-sm font-semibold font-body text-cream hover:bg-ink-soft transition">
          <FiPlus size={16} /> Nuevo trabajador
        </button>
      </div>

      {loading ? (
        <p className="text-sm text-ink/40 font-body">Cargando trabajadores...</p>
      ) : workers.length === 0 ? (
        <div className="rounded-xl border border-dashed border-ink/15 py-16 text-center">
          <p className="text-sm text-ink/40 font-body">Aún no tienes trabajadores registrados.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {workers.map((worker) => (
            <WorkerCard
              key={worker.id}
              worker={worker}
              isSelf={worker.user_id === user?.id}
              onEdit={() => openEdit(worker)}
              onDelete={() => handleDelete(worker)}
            />
          ))}
        </div>
      )}

      <WorkerFormDrawer open={formOpen} onClose={() => setFormOpen(false)} worker={editingWorker} onSaved={load} />
    </div>
  );
}