import { create } from 'zustand';
import type { Schedule } from '../types.d';

interface FavoritesState {
  favorites: Schedule[];
  toggleFavorite: (schedule: Schedule) => void;
  removeFavorite: (id: string) => void;
}

function readFavorites(): Schedule[] {
  try {
    const saved = JSON.parse(localStorage.getItem('favorites') ?? '[]');
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function saveFavorites(favorites: Schedule[]) {
  localStorage.setItem('favorites', JSON.stringify(favorites));
  return { favorites };
}

export default create<FavoritesState>((set) => ({
  favorites: readFavorites(),
  toggleFavorite: (schedule) => set(({ favorites }) => saveFavorites(
    favorites.some(({ id }) => id === schedule.id)
      ? favorites.filter(({ id }) => id !== schedule.id)
      : [...favorites, schedule]
  )),
  removeFavorite: (id) => set(({ favorites }) =>
    saveFavorites(favorites.filter((item) => item.id !== id))
  ),
}));
