import { Stop } from '@/src/domain/entities/Stop';
import { Coordinates } from '@/src/domain/value-objects/Coordinates';
import { SqliteStopRowDto } from '../dto/SqliteStopRowDto';

export class SqliteStopMapper {
  static toEntity(row: SqliteStopRowDto): Stop {
    return new Stop(
      row.stopId,
      row.stopName,
      new Coordinates(row.stopLat, row.stopLon),
      row.stopDesc || undefined,
      row.notes || undefined
    );
  }

  static toRow(entity: Stop): SqliteStopRowDto {
    return {
      stopId: entity.stopId,
      stopName: entity.stopName,
      stopDesc: entity.stopDesc ?? null,
      stopLat: entity.coordinates.latitude,
      stopLon: entity.coordinates.longitude,
      notes: entity.notes ?? null,
    };
  }
}
