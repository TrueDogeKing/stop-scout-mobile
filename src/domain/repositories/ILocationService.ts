import { Coordinates } from '../value-objects/Coordinates';

/** Port: dostęp do pozycji urządzenia. Domena nie zależy od expo-location. */
export interface ILocationService {
  requestPermissions(): Promise<boolean>;
  /** null, gdy użytkownik odmówił uprawnień */
  getCurrentPosition(): Promise<Coordinates | null>;
}
