import { Coordinates } from '../Coordinates';

describe('Value Object: Coordinates', () => {
  it('tworzy poprawną instancję dla prawidłowych danych geograficznych', () => {
    const c = new Coordinates(54.352, 18.646, 5.0);
    expect(c.latitude).toBe(54.352);
    expect(c.longitude).toBe(18.646);
    expect(c.accuracy).toBe(5.0);
    expect(new Coordinates(54.352, 18.646).accuracy).toBeNull();
  });

  it('rzuca wyjątek przy próbie utworzenia współrzędnych spoza zakresu', () => {
    expect(() => new Coordinates(95, 18.0)).toThrow('Nieprawidłowa szerokość');
    expect(() => new Coordinates(-91, 18.0)).toThrow('Nieprawidłowa szerokość');
    expect(() => new Coordinates(54.0, 185)).toThrow('Nieprawidłowa długość');
    expect(() => new Coordinates(54.0, -181)).toThrow('Nieprawidłowa długość');
    expect(() => new Coordinates(NaN, 18.0)).toThrow();
    expect(() => new Coordinates(54.0, NaN)).toThrow();
  });

  it('porównuje współrzędne metodą equals()', () => {
    const a = new Coordinates(54.352, 18.646);
    expect(a.equals(new Coordinates(54.352, 18.646))).toBe(true);
    expect(a.equals(new Coordinates(54.353, 18.646))).toBe(false);
    expect(a.equals(null)).toBe(false);
    expect(a.equals(undefined)).toBe(false);
  });

  it('oblicza odległość za pomocą wzoru Haversine (distanceToInMeters)', () => {
    const gdanskGlowny = new Coordinates(54.352, 18.646);
    const sopot = new Coordinates(54.4418, 18.56);
    expect(gdanskGlowny.distanceToInMeters(gdanskGlowny)).toBe(0);

    const distance = gdanskGlowny.distanceToInMeters(sopot);
    expect(distance).toBeGreaterThan(11000);
    expect(distance).toBeLessThan(12000);
    // symetria
    expect(sopot.distanceToInMeters(gdanskGlowny)).toBe(distance);
  });
});
