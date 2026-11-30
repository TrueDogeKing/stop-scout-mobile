import { Stop } from '@/src/domain/entities/Stop';
import { IStopRepository } from '@/src/domain/repositories/IStopRepository';
import { Coordinates } from '@/src/domain/value-objects/Coordinates';
import { useStore } from '../useStore';

const stop = (id: number) => new Stop(id, `Przystanek ${id}`, new Coordinates(54.35, 18.64));

function makeRepo(): jest.Mocked<IStopRepository> {
  return {
    initDatabase: jest.fn(),
    getAllStops: jest.fn(),
    saveStops: jest.fn(),
    getStopsInBoundingBox: jest.fn(),
    getFavorites: jest.fn(),
    saveFavorite: jest.fn().mockResolvedValue(undefined),
    removeFavorite: jest.fn().mockResolvedValue(undefined),
    updateFavoriteNote: jest.fn(),
  };
}

describe('Zustand: Optimistic UI dla ulubionych', () => {
  beforeEach(() => {
    useStore.setState({ user: 'u1', username: 'jan', favoriteStops: [stop(1)] });
    jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('dodaje przystanek do stanu zanim zapis do bazy się zakończy', async () => {
    const repo = makeRepo();
    let finishSave!: () => void;
    repo.saveFavorite.mockReturnValue(new Promise<void>((resolve) => (finishSave = resolve)));

    const pending = useStore.getState().addFavoriteOptimistic(stop(2), repo);
    expect(useStore.getState().favoriteStops.map((s) => s.stopId)).toEqual([1, 2]);

    finishSave();
    await pending;
    expect(repo.saveFavorite).toHaveBeenCalledWith('u1', stop(2));
    expect(useStore.getState().favoriteStops).toHaveLength(2);
  });

  it('cofa dodanie, gdy SQLite odrzuci zapis (rollback)', async () => {
    const repo = makeRepo();
    repo.saveFavorite.mockRejectedValue(new Error('dysk pełny'));

    await useStore.getState().addFavoriteOptimistic(stop(2), repo);

    expect(useStore.getState().favoriteStops.map((s) => s.stopId)).toEqual([1]);
    expect(console.error).toHaveBeenCalled();
  });

  it('cofa usunięcie, gdy SQLite odrzuci operację', async () => {
    const repo = makeRepo();
    repo.removeFavorite.mockRejectedValue(new Error('blokada bazy'));

    await useStore.getState().removeFavoriteOptimistic(1, repo);

    expect(useStore.getState().favoriteStops.map((s) => s.stopId)).toEqual([1]);
  });

  it('nic nie robi bez zalogowanego użytkownika', async () => {
    useStore.setState({ user: null });
    const repo = makeRepo();
    await useStore.getState().addFavoriteOptimistic(stop(2), repo);
    expect(repo.saveFavorite).not.toHaveBeenCalled();
  });
});
