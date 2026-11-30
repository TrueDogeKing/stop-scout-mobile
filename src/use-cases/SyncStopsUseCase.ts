import { Stop } from '@/src/domain/entities/Stop';
import { IStopRepository } from '@/src/domain/repositories/IStopRepository';
import { IZtmApiRepository } from '@/src/domain/repositories/IZtmApiRepository';

/**
 * Cache-first: najpierw lokalna baza SQLite (działa offline),
 * sieć tylko przy pustym cache albo wymuszonym odświeżeniu.
 */
export class SyncStopsUseCase {
  constructor(
    private readonly stopRepo: IStopRepository,
    private readonly apiRepo: IZtmApiRepository
  ) {}

  async execute(forceRefresh = false): Promise<Stop[]> {
    await this.stopRepo.initDatabase();

    if (!forceRefresh) {
      const cached = await this.stopRepo.getAllStops();
      if (cached.length > 0) return cached;
    }

    const remoteStops = await this.apiRepo.fetchStopsFromApi();
    await this.stopRepo.saveStops(remoteStops);
    return remoteStops;
  }
}
