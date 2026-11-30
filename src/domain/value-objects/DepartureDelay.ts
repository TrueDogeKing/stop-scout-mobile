export type DelaySeverity = 'ON_TIME' | 'MINOR' | 'MAJOR';

/** Próg (w sekundach), od którego opóźnienie jest poważne i pulsuje w UI. */
export const MAJOR_DELAY_THRESHOLD_SECONDS = 120;

/**
 * Value Object: opóźnienie odjazdu.
 * Zawiera regułę biznesową klasyfikacji, więc komponent UI tylko ją wyświetla.
 */
export class DepartureDelay {
  public readonly seconds: number;
  public readonly severity: DelaySeverity;
  public readonly formattedText: string;
  public readonly shouldAnimate: boolean;

  constructor(delayInSeconds: number | null | undefined) {
    const seconds =
      typeof delayInSeconds === 'number' && Number.isFinite(delayInSeconds)
        ? delayInSeconds
        : 0;
    this.seconds = seconds;

    if (seconds <= 0) {
      this.severity = 'ON_TIME';
      this.formattedText = 'Na czas';
      this.shouldAnimate = false;
    } else if (seconds < MAJOR_DELAY_THRESHOLD_SECONDS) {
      this.severity = 'MINOR';
      this.formattedText = `+${seconds}s`;
      this.shouldAnimate = false;
    } else {
      this.severity = 'MAJOR';
      this.formattedText = `+${Math.floor(seconds / 60)} min`;
      this.shouldAnimate = true;
    }

    Object.freeze(this);
  }

  isDelayed(): boolean {
    return this.seconds > 0;
  }

  equals(other: DepartureDelay): boolean {
    return other instanceof DepartureDelay && this.seconds === other.seconds;
  }
}
