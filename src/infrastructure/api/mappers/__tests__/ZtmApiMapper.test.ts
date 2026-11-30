import { ZtmDepartureDto } from '../../dto/ZtmDepartureDto';
import { ZtmStopDto } from '../../dto/ZtmStopDto';
import { ZtmApiMapper } from '../ZtmApiMapper';

describe('Mapper: ZtmApiMapper', () => {
  it('generuje unikalne identyfikatory encji Departure nawet przy zduplikowanym dto.id z API ZTM', () => {
    const dto: ZtmDepartureDto = {
      id: 'TRIP_9981',
      routeId: 10177,
      headsign: 'Brętowo PKM',
      theoreticalTime: '2026-10-15T12:10:00Z',
      delayInSeconds: 60,
    };

    const first = ZtmApiMapper.toDepartureEntity(dto, 0);
    const second = ZtmApiMapper.toDepartureEntity({ ...dto }, 1);

    expect(first.id).not.toBe(second.id);
    expect(first.routeNumber.value).toBe('177');
    expect(first.delay.seconds).toBe(60);
  });

  it('tworzy bezpieczny identyfikator oraz nazwę zastępczą przy brakujących polach DTO', () => {
    const departure = ZtmApiMapper.toDepartureEntity(
      { routeId: 6, headsign: 'Łostowice', theoreticalTime: '12:30', estimatedTime: null, delayInSeconds: null },
      0
    );
    expect(departure.id).toBe('6-12:30-0');
    expect(departure.estimatedTime).toBeUndefined();
    expect(departure.delay.severity).toBe('ON_TIME');

    const stop = ZtmApiMapper.toStopEntity({
      stopId: 2072,
      stopName: null,
      stopDesc: null,
      stopLat: '54.352',
      stopLon: '18.646',
    } as ZtmStopDto);
    expect(stop.stopName).toBe('Przystanek #2072');
    expect(stop.coordinates.latitude).toBe(54.352);
  });

  it('używa stopDesc, gdy brakuje stopName', () => {
    const stop = ZtmApiMapper.toStopEntity({
      stopId: '1541',
      stopName: '  ',
      stopDesc: 'Brama Oliwska (N/Ż)',
      stopLat: 54.36,
      stopLon: 18.64,
    });
    expect(stop.stopId).toBe(1541);
    expect(stop.stopName).toBe('Brama Oliwska (N/Ż)');
  });
});
