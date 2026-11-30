import { Departure } from '@/src/domain/entities/Departure';
import { Stop } from '@/src/domain/entities/Stop';
import { Coordinates } from '@/src/domain/value-objects/Coordinates';
import { ZtmDepartureDto } from '../dto/ZtmDepartureDto';
import { ZtmStopDto } from '../dto/ZtmStopDto';

export class ZtmApiMapper {
  static toStopEntity(dto: ZtmStopDto): Stop {
    const name = dto.stopName?.trim() || dto.stopDesc?.trim() || `Przystanek #${dto.stopId}`;
    return new Stop(
      Number(dto.stopId),
      name,
      new Coordinates(Number(dto.stopLat), Number(dto.stopLon)),
      dto.stopDesc?.trim() || undefined
    );
  }

  /**
   * ZTM potrafi zwrócić kilka odjazdów z tym samym `id`,
   * więc indeks w kluczu gwarantuje unikalność w FlatList.
   */
  static toDepartureEntity(dto: ZtmDepartureDto, index: number): Departure {
    return new Departure(
      `${dto.id ?? dto.routeId}-${dto.theoreticalTime}-${index}`,
      dto.routeId,
      dto.headsign,
      dto.theoreticalTime,
      dto.estimatedTime || undefined,
      dto.delayInSeconds ?? null
    );
  }
}
