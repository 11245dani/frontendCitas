import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { favoritesApi } from '../api/favorites';
import { alerts } from '../lib/alerts';
import type { FavoriteType } from '../types';

interface FavoritesContextType {
  isFavorited: (type: FavoriteType, id: number) => boolean;
  toggleFavorite: (type: FavoriteType, id: number) => Promise<void>;
  loading: boolean;
}

const FavoritesContext = createContext<FavoritesContextType | undefined>(undefined);

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const [businessIds, setBusinessIds] = useState<Set<number>>(new Set());
  const [workerIds, setWorkerIds] = useState<Set<number>>(new Set());
  const [serviceIds, setServiceIds] = useState<Set<number>>(new Set());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    favoritesApi.list()
      .then((res) => {
        setBusinessIds(new Set(res.data.businesses.map((b) => b.business_id)));
        setWorkerIds(new Set(res.data.workers.map((w) => w.worker_id)));
        setServiceIds(new Set(res.data.services.map((s) => s.service_id)));
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  function isFavorited(type: FavoriteType, id: number): boolean {
    if (type === 'business') return businessIds.has(id);
    if (type === 'worker') return workerIds.has(id);
    return serviceIds.has(id);
  }

  async function toggleFavorite(type: FavoriteType, id: number) {
    const setForType = type === 'business' ? setBusinessIds : type === 'worker' ? setWorkerIds : setServiceIds;
    const wasAlreadyFavorited = isFavorited(type, id);

    setForType((prev) => {
      const next = new Set(prev);
      wasAlreadyFavorited ? next.delete(id) : next.add(id);
      return next;
    });

    try {
      await favoritesApi.toggle(type, id);
    } catch {
      setForType((prev) => {
        const next = new Set(prev);
        wasAlreadyFavorited ? next.add(id) : next.delete(id);
        return next;
      });
      alerts.error('No pudimos actualizar tus favoritos.');
    }
  }

  return (
    <FavoritesContext.Provider value={{ isFavorited, toggleFavorite, loading }}>
      {children}
    </FavoritesContext.Provider>
  );
}

export function useFavorites() {
  const context = useContext(FavoritesContext);
  if (!context) throw new Error('useFavorites debe usarse dentro de un FavoritesProvider');
  return context;
}