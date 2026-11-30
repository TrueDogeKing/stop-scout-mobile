import { Coordinates } from '../value-objects/Coordinates';

/** Encja: przystanek (tożsamość = stopId). */
export class Stop {
  constructor(
    public readonly stopId: number,
    public readonly stopName: string,
    public readonly coordinates: Coordinates,
    public readonly stopDesc?: string,
    public readonly notes?: string
  ) {
    if (!stopId || stopId <= 0) throw new Error(`Nieprawidłowy identyfikator przystanku: ${stopId}`);
    if (!stopName || stopName.trim() === '') throw new Error('Nazwa przystanku nie może być pusta.');
  }

  distanceToInMeters(target: Coordinates): number {
    return this.coordinates.distanceToInMeters(target);
  }

  withNotes(notes: string): Stop {
    return new Stop(this.stopId, this.stopName, this.coordinates, this.stopDesc, notes);
  }
}
