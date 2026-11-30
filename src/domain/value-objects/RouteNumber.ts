/**
 * Value Object: numer linii ZTM Gdańsk.
 *
 * System TRISTAR zwraca identyfikatory z prefiksem przewoźnika/typu (np. 10177),
 * a pasażer zna linię jako "177". Obiekt jest niemutowalny, a normalizacja
 * odbywa się raz, w konstruktorze.
 */
export class RouteNumber {
  public readonly value: string;

  constructor(rawRouteId: number | string | null | undefined) {
    this.value = RouteNumber.normalize(rawRouteId);
    Object.freeze(this);
  }

  private static normalize(raw: number | string | null | undefined): string {
    if (raw === null || raw === undefined) return '?';

    const trimmed = String(raw).trim();
    if (trimmed === '') return '?';

    const numeric = Number(trimmed);
    if (Number.isInteger(numeric)) {
      return numeric >= 10000 ? String(numeric % 10000) : String(numeric);
    }

    return trimmed.toUpperCase();
  }

  /** Linie nocne mają prefiks "N" (np. N1, N14). */
  isNightLine(): boolean {
    return this.value.startsWith('N');
  }

  equals(other: RouteNumber): boolean {
    return other instanceof RouteNumber && this.value === other.value;
  }

  toString(): string {
    return this.value;
  }
}
