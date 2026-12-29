import api from './axios';
import type { FavoritesData, FavoriteType } from '../types';

export const favoritesApi = {
  list: () => api.get<FavoritesData>('/favorites'),
  toggle: (type: FavoriteType, id: number) =>
    api.post<{ favorited: boolean }>('/favorites/toggle', { type, id }),
};