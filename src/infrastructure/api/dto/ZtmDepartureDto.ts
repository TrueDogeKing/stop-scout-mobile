/** Rekord odjazdu z /departures?stopId=... Czasy w ISO-8601 UTC. */
export interface ZtmDepartureDto {
  id?: string;
  routeId: number | string;
  headsign: string;
  theoreticalTime: string;
  estimatedTime?: string | null;
  delayInSeconds?: number | null;
  [key: string]: unknown;
}
