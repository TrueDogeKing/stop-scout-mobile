import { Departure } from '@/src/domain/entities/Departure';
import { IZtmApiRepository } from '@/src/domain/repositories/IZtmApiRepository';
import { GetLiveDeparturesUseCase } from '../GetLiveDeparturesUseCase';

describe('GetLiveDeparturesUseCase', () => {
  let mockApiRepo: jest.Mocked<IZtmApiRepository>;

  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date('2026-10-15T12:00:00'));
    mockApiRepo = { fetchStopsFromApi: jest.fn(), fetchDepartures: jest.fn() };
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('odrzuca kursy starsze niż 2 minuty, a zachowuje te z ostatnich 2 minut i przyszłe', async () => {
    const rawData = [
      new Departure('1', 2, 'Jelitkowo', '11:57'),
      new Departure('2', 6, 'Łostowice', '11:58'),
      new Departure('3', 9, 'Strzyża PKM', '11:59'),
      new Departure('4', 10177, 'Brętowo PKM', '12:05'),
    ];
    mockApiRepo.fetchDepartures.mockResolvedValue(rawData);

    const result = await new GetLiveDeparturesUseCase(mockApiRepo).execute(2072);

    expect(mockApiRepo.fetchDepartures).toHaveBeenCalledWith(2072);
    expect(result).toHaveLength(3);
    expect(result.map((d) => d.routeNumber.value)).toEqual(['6', '9', '177']);
  });

  it('daje priorytet estimatedTime przed theoreticalTime przy sprawdzaniu reguły 2 minut', async () => {
    mockApiRepo.fetchDepartures.mockResolvedValue([
      new Departure('1', 8, 'Stogi Plaża', '11:55', '12:03', 480),
    ]);

    const result = await new GetLiveDeparturesUseCase(mockApiRepo).execute(2072);

    expect(result).toHaveLength(1);
    expect(result[0].routeNumber.value).toBe('8');
  });

  it('obsługuje czasy ISO-8601 UTC zwracane przez API ZTM', async () => {
    const now = Date.now();
    const iso = (offsetMin: number) => new Date(now + offsetMin * 60000).toISOString();
    mockApiRepo.fetchDepartures.mockResolvedValue([
      new Departure('old', 2, 'A', iso(-5)),
      new Departure('fresh', 3, 'B', iso(-1)),
      new Departure('future', 5, 'C', iso(10)),
    ]);

    const result = await new GetLiveDeparturesUseCase(mockApiRepo).execute(1);

    expect(result.map((d) => d.id)).toEqual(['fresh', 'future']);
  });
});
