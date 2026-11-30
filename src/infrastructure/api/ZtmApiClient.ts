import { Departure } from '@/src/domain/entities/Departure';
import { Stop } from '@/src/domain/entities/Stop';
import { IZtmApiRepository } from '@/src/domain/repositories/IZtmApiRepository';
import { ZtmDepartureDto } from './dto/ZtmDepartureDto';
import { ZtmStopDto } from './dto/ZtmStopDto';
import { ZtmApiMapper } from './mappers/ZtmApiMapper';

export class ZtmApiClient implements IZtmApiRepository {
  private readonly stopsUrl =
    'https://ckan.multimediagdansk.pl/dataset/c24aa637-3619-4dc2-a171-a23eec8f2172/resource/4c4025f0-01bf-41f7-a39f-d156d201b82b/download/stops.json';
  private readonly departuresUrl = 'https://ckan2.multimediagdansk.pl/departures';

  async fetchStopsFromApi(): Promise<Stop[]> {
    const response = await fetch(this.stopsUrl);
    if (!response.ok) throw new Error(`Błąd pobierania przystanków ZTM: ${response.status}`);

    // Plik ma postać { "RRRR-MM-DD": { stops: [...] }, ... }; bierzemy pierwszy (bieżący) dzień.
    const json = (await response.json()) as Record<string, { stops?: ZtmStopDto[] }>;
    const rawStops = json[Object.keys(json)[0]]?.stops ?? [];

    const stops: Stop[] = [];
    for (const dto of rawStops) {
      if (!dto.stopId || !dto.stopLat || !dto.stopLon) continue;
      try {
        stops.push(ZtmApiMapper.toStopEntity(dto));
      } catch {
        // pojedynczy uszkodzony rekord nie może zablokować synchronizacji
      }
    }
    return stops;
  }

  async fetchDepartures(stopId: number): Promise<Departure[]> {
    const response = await fetch(`${this.departuresUrl}?stopId=${stopId}`);
    if (!response.ok) throw new Error(`Błąd pobierania odjazdów dla słupka ${stopId}`);

    const json = (await response.json()) as { departures?: ZtmDepartureDto[] };
    return (json.departures || []).map((dto, index) => ZtmApiMapper.toDepartureEntity(dto, index));
  }
}
