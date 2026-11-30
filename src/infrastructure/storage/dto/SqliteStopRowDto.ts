/** Kształt wiersza tabel `stops` / `favorites` w SQLite. */
export interface SqliteStopRowDto {
  stopId: number;
  stopName: string;
  stopDesc: string | null;
  stopLat: number;
  stopLon: number;
  notes?: string | null;
}
