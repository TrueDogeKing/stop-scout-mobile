import { Departure } from '@/src/domain/entities/Departure';
import { IZtmApiRepository } from '@/src/domain/repositories/IZtmApiRepository';

/** Odjazdy starsze niż tyle minut są odrzucane (pojazd już odjechał). */
const MAX_MINUTES_IN_PAST = 2;

export class GetLiveDeparturesUseCase {
  constructor(private readonly apiRepo: IZtmApiRepository) {}

  async execute(stopId: number): Promise<Departure[]> {
    const departures = await this.apiRepo.fetchDepartures(stopId);
    const now = Date.now();

    return departures.filter((dep) => {
      const timeStr = dep.estimatedTime || dep.theoreticalTime;
      if (!timeStr) return true;

      let depTimestamp: number;
      if (timeStr.includes('T') || timeStr.includes('-')) {
        // ISO-8601 UTC, np. "2026-11-29T15:24:00Z"
        depTimestamp = new Date(timeStr).getTime();
      } else {
        // awaryjnie "HH:MM" w czasie lokalnym, dzisiaj
        const [hours, minutes] = timeStr.split(':').map(Number);
        const date = new Date(now);
        date.setHours(hours, minutes, 0, 0);
        depTimestamp = date.getTime();
      }
      if (Number.isNaN(depTimestamp)) return true;

      const diffInMinutes = (depTimestamp - now) / 60000;
      return diffInMinutes >= -MAX_MINUTES_IN_PAST;
    });
  }
}
