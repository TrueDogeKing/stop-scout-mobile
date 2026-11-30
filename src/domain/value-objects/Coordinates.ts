/** Value Object: współrzędne geograficzne (WGS-84). */
export class Coordinates {
  constructor(
    public readonly latitude: number,
    public readonly longitude: number,
    public readonly accuracy: number | null = null
  ) {
    if (Number.isNaN(latitude) || latitude < -90 || latitude > 90) {
      throw new Error(`Nieprawidłowa szerokość geograficzna (latitude): ${latitude}`);
    }
    if (Number.isNaN(longitude) || longitude < -180 || longitude > 180) {
      throw new Error(`Nieprawidłowa długość geograficzna (longitude): ${longitude}`);
    }
    Object.freeze(this);
  }

  equals(other: Coordinates | null | undefined): boolean {
    if (!other) return false;
    return this.latitude === other.latitude && this.longitude === other.longitude;
  }

  /** Odległość po kuli ziemskiej (wzór Haversine), zaokrąglona do metra. */
  distanceToInMeters(other: Coordinates): number {
    const R = 6371e3;
    const toRad = (deg: number) => (deg * Math.PI) / 180;
    const phi1 = toRad(this.latitude);
    const phi2 = toRad(other.latitude);
    const dPhi = toRad(other.latitude - this.latitude);
    const dLambda = toRad(other.longitude - this.longitude);

    const a =
      Math.sin(dPhi / 2) ** 2 + Math.cos(phi1) * Math.cos(phi2) * Math.sin(dLambda / 2) ** 2;
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return Math.round(R * c);
  }
}
