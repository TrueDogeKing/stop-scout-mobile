import { Coordinates } from '../Coordinates';
import { GeoBoundingBox } from '../GeoBoundingBox';

describe('Value Object: GeoBoundingBox', () => {
  it('rzuca wyjątek, jeśli minLat > maxLat lub minLon > maxLon', () => {
    expect(() => new GeoBoundingBox(54.4, 54.3, 18.5, 18.7, 15)).toThrow(
      'Wartość minLat nie może być większa niż maxLat.'
    );
    expect(() => new GeoBoundingBox(54.3, 54.4, 18.7, 18.5, 15)).toThrow(
      'Wartość minLon nie może być większa niż maxLon.'
    );
  });

  it('włącza renderowanie markerów tylko od wymaganego poziomu przybliżenia (zoom >= 15)', () => {
    expect(new GeoBoundingBox(54.3, 54.4, 18.5, 18.7, 14).shouldRenderMarkers()).toBe(false);
    expect(new GeoBoundingBox(54.3, 54.4, 18.5, 18.7, 15).shouldRenderMarkers()).toBe(true);
    expect(new GeoBoundingBox(54.3, 54.4, 18.5, 18.7, 18).shouldRenderMarkers()).toBe(true);
  });

  it('sprawdza, czy punkt Coordinates mieści się wewnątrz wycinka mapy', () => {
    const box = new GeoBoundingBox(54.3, 54.4, 18.5, 18.7, 15);
    expect(box.contains(new Coordinates(54.352, 18.646))).toBe(true);
    expect(box.contains(new Coordinates(54.3, 18.5))).toBe(true); // granica włącznie
    expect(box.contains(new Coordinates(54.45, 18.6))).toBe(false);
    expect(box.contains(new Coordinates(54.35, 18.8))).toBe(false);
  });
});
