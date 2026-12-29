import { useEffect, useState, type FormEvent } from 'react';
import { FiPlus, FiTrash2, FiEdit2, FiCheck, FiX } from 'react-icons/fi';
import { isAxiosError } from 'axios';
import { Drawer } from '../ui/Drawer';
import { categoriesApi } from '../../api/services';
import { alerts } from '../../lib/alerts';
import type { ServiceCategory, ApiError } from '../../types';

export function CategoryManagerDrawer({ open, onClose, onChange }: {
  open: boolean;
  onClose: () => void;
  onChange: () => void;
}) {
  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [loading, setLoading] = useState(false);
  const [newName, setNewName] = useState('');
  const [creating, setCreating] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingName, setEditingName] = useState('');

  function load() {
    setLoading(true);
    categoriesApi.list()
      .then((res) => setCategories(res.data))
      .catch(() => alerts.error('No pudimos cargar las categorías.'))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    if (open) load();
  }, [open]);

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    if (!newName.trim()) return;
    setCreating(true);
    try {
      await categoriesApi.create(newName.trim());
      setNewName('');
      load();
      onChange();
    } catch (err) {
      if (isAxiosError<ApiError>(err) && err.response?.status === 422) {
        alerts.error(err.response.data.errors?.name?.[0] ?? 'No pudimos crear la categoría.');
      } else {
        alerts.error('No pudimos crear la categoría.');
      }
    } finally {
      setCreating(false);
    }
  }

  function startEdit(cat: ServiceCategory) {
    setEditingId(cat.id);
    setEditingName(cat.name);
  }

  async function saveEdit(id: number) {
    if (!editingName.trim()) return;
    try {
      await categoriesApi.update(id, editingName.trim());
      setEditingId(null);
      load();
      onChange();
    } catch {
      alerts.error('No pudimos actualizar la categoría.');
    }
  }

  async function handleDelete(cat: ServiceCategory) {
    const confirmed = await alerts.confirm(`Se eliminará "${cat.name}". Los servicios en esta categoría quedarán sin categoría.`, 'Sí, eliminar');
    if (!confirmed) return;

    try {
      await categoriesApi.remove(cat.id);
      load();
      onChange();
    } catch {
      alerts.error('No pudimos eliminar la categoría.');
    }
  }

  return (
    <Drawer open={open} onClose={onClose} title="Categorías de servicio">
      <form onSubmit={handleCreate} className="flex gap-2 mb-6">
        <input
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="Ej: Coloración"
          className="flex-1 rounded-lg border border-ink/15 bg-white px-3 py-2.5 font-body text-sm text-ink placeholder:text-ink/30 focus:outline-none focus:ring-2 focus:ring-brass/40 focus:border-brass"
        />
        <button
          type="submit"
          disabled={creating}
          className="shrink-0 flex items-center gap-1.5 rounded-lg bg-ink px-4 text-sm font-semibold text-cream font-body hover:bg-ink-soft transition disabled:opacity-60"
        >
          <FiPlus size={16} /> {creating ? '...' : 'Agregar'}
        </button>
      </form>

      {loading ? (
        <p className="text-sm text-ink/40 font-body">Cargando...</p>
      ) : categories.length === 0 ? (
        <p className="text-sm text-ink/40 font-body">Aún no tienes categorías.</p>
      ) : (
        <ul className="space-y-2">
          {categories.map((cat) => (
            <li key={cat.id} className="flex items-center gap-2 rounded-lg border border-ink/10 px-3 py-2.5">
              {editingId === cat.id ? (
                <>
                  <input
                    value={editingName}
                    onChange={(e) => setEditingName(e.target.value)}
                    autoFocus
                    className="flex-1 rounded-md border border-brass/50 px-2 py-1 text-sm font-body focus:outline-none"
                  />
                  <button type="button" onClick={() => saveEdit(cat.id)} className="text-teal hover:text-teal/70 p-1"><FiCheck size={16} /></button>
                  <button type="button" onClick={() => setEditingId(null)} className="text-ink/40 hover:text-ink p-1"><FiX size={16} /></button>
                </>
              ) : (
                <>
                  <span className="flex-1 text-sm font-body text-ink">{cat.name}</span>
                  <button type="button" onClick={() => startEdit(cat)} className="text-ink/40 hover:text-ink p-1"><FiEdit2 size={14} /></button>
                  <button type="button" onClick={() => handleDelete(cat)} className="text-ink/40 hover:text-red-500 p-1"><FiTrash2 size={14} /></button>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </Drawer>
  );
}