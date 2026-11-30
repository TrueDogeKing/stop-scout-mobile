import { Coordinates } from './Coordinates';

/** Value Object: prostokątny wycinek mapy widoczny na ekranie. */
export class GeoBoundingBox {
  static readonly MIN_ZOOM_FOR_MARKERS = 15;

  constructor(
    public readonly minLat: number,
    public readonly maxLat: number,
    public readonly minLon: number,
    public readonly maxLon: number,
    public readonly zoomLevel: number
  ) {
    if (minLat > maxLat) throw new Error('Wartość minLat nie może być większa niż maxLat.');
    if (minLon > maxLon) throw new Error('Wartość minLon nie może być większa niż maxLon.');
    Object.freeze(this);
  }

  /** Pinezki rysujemy dopiero przy dużym przybliżeniu, żeby nie zamulić WebView. */
  shouldRenderMarkers(): boolean {
    return this.zoomLevel >= GeoBoundingBox.MIN_ZOOM_FOR_MARKERS;
  }

  contains(coords: Coordinates): boolean {
    return (
      coords.latitude >= this.minLat &&
      coords.latitude <= this.maxLat &&
      coords.longitude >= this.minLon &&
      coords.longitude <= this.maxLon
    );
  }
}
