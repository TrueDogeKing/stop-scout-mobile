import { create } from 'zustand';

import { Stop } from '@/src/domain/entities/Stop';
import { IStopRepository } from '@/src/domain/repositories/IStopRepository';

/** Dworzec Główny – domyślny przystanek, zanim użytkownik wybierze inny. */
export const DEFAULT_STOP_ID = 2072;

interface AppState {
  /** id zalogowanego użytkownika (klucz w tabeli favorites) */
  user: string | null;
  username: string | null;
  favoriteStops: Stop[];
  selectedStopId: number;
  selectedStopName: string;

  login: (userId: string, username?: string) => void;
  logout: () => void;
  selectStop: (stopId: number, stopName: string) => void;
  setFavorites: (stops: Stop[]) => void;
  addStop: (stop: Stop) => void;
  removeStop: (stopId: number) => void;
  loadFavorites: (repo: IStopRepository) => Promise<void>;
  addFavoriteOptimistic: (stop: Stop, repo: IStopRepository) => Promise<void>;
  removeFavoriteOptimistic: (stopId: number, repo: IStopRepository) => Promise<void>;
}

export const useStore = create<AppState>((set, get) => ({
  user: null,
  username: null,
  favoriteStops: [],
  selectedStopId: DEFAULT_STOP_ID,
  selectedStopName: 'Dworzec Główny',

  login: (userId, username) => set({ user: userId, username: username ?? userId }),
  logout: () => set({ user: null, username: null, favoriteStops: [] }),
  selectStop: (stopId, stopName) => set({ selectedStopId: stopId, selectedStopName: stopName }),
  setFavorites: (stops) => set({ favoriteStops: stops }),
  addStop: (stop) =>
    set((state) => ({
      favoriteStops: [...state.favoriteStops.filter((s) => s.stopId !== stop.stopId), stop],
    })),
  removeStop: (stopId) =>
    set((state) => ({ favoriteStops: state.favoriteStops.filter((s) => s.stopId !== stopId) })),

  loadFavorites: async (repo) => {
    const { user } = get();
    if (!user) return;
    const stops = await repo.getFavorites(user);
    set({ favoriteStops: stops });
  },

  addFavoriteOptimistic: async (stop, repo) => {
    const { user, favoriteStops } = get();
    if (!user) return;

    const previousStops = favoriteStops;
    // 1. Natychmiastowa aktualizacja UI (0 ms opóźnienia)
    set({ favoriteStops: [...previousStops.filter((s) => s.stopId !== stop.stopId), stop] });

    try {
      // 2. Zapis w tle
      await repo.saveFavorite(user, stop);
    } catch (error) {
      // 3. Rollback, gdy baza odrzuci zapis
      set({ favoriteStops: previousStops });
      console.error('Błąd zapisu do SQLite, cofnięto stan UI:', error);
    }
  },

  removeFavoriteOptimistic: async (stopId, repo) => {
    const { user, favoriteStops } = get();
    if (!user) return;

    const previousStops = favoriteStops;
    set({ favoriteStops: previousStops.filter((s) => s.stopId !== stopId) });

    try {
      await repo.removeFavorite(user, stopId);
    } catch (error) {
      set({ favoriteStops: previousStops });
      console.error('Błąd usuwania z SQLite, cofnięto stan UI:', error);
    }
  },
}));
