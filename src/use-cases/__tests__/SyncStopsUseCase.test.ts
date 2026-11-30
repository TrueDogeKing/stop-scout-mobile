import { Stop } from '@/src/domain/entities/Stop';
import { IStopRepository } from '@/src/domain/repositories/IStopRepository';
import { IZtmApiRepository } from '@/src/domain/repositories/IZtmApiRepository';
import { Coordinates } from '@/src/domain/value-objects/Coordinates';
import { SyncStopsUseCase } from '../SyncStopsUseCase';

const stop = (id: number) => new Stop(id, `Przystanek ${id}`, new Coordinates(54.35, 18.64));

function makeStopRepo(cached: Stop[]): jest.Mocked<IStopRepository> {
  return {
    initDatabase: jest.fn().mockResolvedValue(undefined),
    getAllStops: jest.fn().mockResolvedValue(cached),
    saveStops: jest.fn().mockResolvedValue(undefined),
    getStopsInBoundingBox: jest.fn(),
    getFavorites: jest.fn(),
    saveFavorite: jest.fn(),
    removeFavorite: jest.fn(),
    updateFavoriteNote: jest.fn(),
  };
}

describe('SyncStopsUseCase (cache-first)', () => {
  let apiRepo: jest.Mocked<IZtmApiRepository>;

  beforeEach(() => {
    apiRepo = { fetchStopsFromApi: jest.fn().mockResolvedValue([stop(1), stop(2)]), fetchDepartures: jest.fn() };
  });

  it('zwraca dane z SQLite bez odpytywania sieci, gdy cache nie jest pusty', async () => {
    const stopRepo = makeStopRepo([stop(7)]);
    const result = await new SyncStopsUseCase(stopRepo, apiRepo).execute();

    expect(result.map((s) => s.stopId)).toEqual([7]);
    expect(apiRepo.fetchStopsFromApi).not.toHaveBeenCalled();
  });

  it('pobiera z API i zapisuje do SQLite, gdy cache jest pusty', async () => {
    const stopRepo = makeStopRepo([]);
    const result = await new SyncStopsUseCase(stopRepo, apiRepo).execute();

    expect(result).toHaveLength(2);
    expect(stopRepo.saveStops).toHaveBeenCalledWith(result);
  });

  it('forceRefresh pomija cache', async () => {
    const stopRepo = makeStopRepo([stop(7)]);
    await new SyncStopsUseCase(stopRepo, apiRepo).execute(true);

    expect(stopRepo.getAllStops).not.toHaveBeenCalled();
    expect(apiRepo.fetchStopsFromApi).toHaveBeenCalledTimes(1);
  });
});
