# Stop Scout: architektura (ściąga do obrony)

## Warstwy (Clean Architecture)

Zależności wskazują tylko do środka: UI → use-case → domena. Infrastruktura implementuje interfejsy z domeny.

| Warstwa | Katalog | Co zawiera | Od czego zależy |
|---|---|---|---|
| Prezentacja | `app/`, `components/` | ekrany Expo Router, `DepartureCard`, `DelayHighlight`, mapa | store, kontener DI, domena |
| Stan | `src/store/useStore.ts` | Zustand: użytkownik, ulubione, wybrany przystanek | interfejsy repozytoriów |
| Aplikacja | `src/use-cases/` | `SyncStopsUseCase`, `GetLiveDeparturesUseCase`, `LoginUserUseCase`, `RegisterUserUseCase` | tylko domena |
| Domena | `src/domain/` | Value Objects, encje, porty (interfejsy) | nic |
| Infrastruktura | `src/infrastructure/` | SQLite, API ZTM, bcrypt, expo-location, DTO i mappery | domena + biblioteki |
| Composition Root | `src/di/container.ts` | tworzy konkretne klasy i wstrzykuje je do use case'ów | wszystko |

## Przepływ danych: odjazdy

```
HomeScreen (app/(tabs)/index.tsx)
  └─ container.liveDeparturesUseCase.execute(stopId)
       └─ IZtmApiRepository.fetchDepartures   ← ZtmApiClient (fetch /departures?stopId=…)
            └─ ZtmApiMapper.toDepartureEntity  (DTO → encja Departure: RouteNumber + DepartureDelay)
       └─ filtr: odrzuca odjazdy starsze niż 2 min (estimatedTime ma pierwszeństwo)
  └─ FlatList → DepartureCard → DelayHighlight (pulsuje od 120 s)
```

## Przepływ danych: przystanki i mapa

```
SyncStopsUseCase (cache-first)
  ├─ SQLite niepuste → zwróć z bazy (działa offline)
  └─ puste → ZtmApiClient.fetchStopsFromApi (stops.json) → SqliteStopRepository.saveStops (transakcja)

Mapa (app/(tabs)/two.tsx, Leaflet w WebView)
  WebView  --MAP_MOVED {bounds, zoom}-->  RN
  RN: new GeoBoundingBox(...)
      zoom < 15  → renderStops([]) + podpowiedź „Przybliż mapę”
      zoom >= 15 → SqliteStopRepository.getStopsInBoundingBox (SELECT … BETWEEN …)
  RN  --injectJavaScript: window.renderStops([...])-->  WebView
  WebView  --ADD_FAVORITE {stop}-->  RN → useStore.addFavoriteOptimistic
  Przycisk „Zlokalizuj mnie” → container.locationService (ExpoLocationService) → window.showUserLocation
```

## Pytania kontrolne

**Encja a Value Object?**
Encja ma tożsamość, która trwa mimo zmian atrybutów (`Stop` = `stopId`, `Departure` = `id`). Value Object nie ma tożsamości: dwa obiekty o tych samych wartościach są równe (`RouteNumber(10177).equals(RouteNumber('177'))`). Value Object jest niemutowalny (`Object.freeze`) i waliduje się w konstruktorze, więc nie da się utworzyć np. `Coordinates(95, 18)`.

**Po co DTO i mappery?**
DTO odwzorowuje dokładnie format zewnętrzny (JSON z ZTM, wiersz SQLite), łącznie z jego wadami: `stopLat` jako tekst, `null` w nazwie, zduplikowane `id`. Mapper tłumaczy go na czystą encję domenową. Gdy ZTM zmieni format, poprawiamy tylko DTO i mapper, a nie domenę czy UI.

**Po co kontener DI?**
Ekrany i use case'y znają tylko interfejsy (`IStopRepository`, `IPasswordHasher`, `ILocationService`). Konkretne klasy tworzy wyłącznie `container.ts`. Dzięki temu testy podstawiają atrapy (`jest.fn()`), a zmiana bcrypt na argon2 czy SQLite na API to jedna linijka w kontenerze.

**Optimistic UI?**
`addFavoriteOptimistic` najpierw zmienia stan (UI reaguje w 0 ms), potem zapisuje do SQLite w tle. Przy błędzie przywraca zapamiętaną poprzednią listę (rollback). Pokrywają to testy w `src/store/__tests__/useStore.test.ts`.

**Dlaczego hasło jest bezpieczne?**
W bazie jest tylko hash bcrypt (sól + 10 rund). Logowanie porównuje hash (`compareSync`) i zwraca jeden komunikat dla złego loginu i złego hasła, żeby nie zdradzać, które konta istnieją. Losowość dla soli pochodzi z `expo-crypto`.

**Dlaczego `PRAGMA foreign_keys = ON`?**
SQLite domyślnie ignoruje klucze obce. Bez tej linii `ON DELETE CASCADE` w tabeli `favorites` nie działa.

## Ćwiczenia na live coding

1. **Nowa metoda w `RouteNumber`**, np. `isTram()` (linie 2–12 to tramwaje):
   dopisz metodę w `src/domain/value-objects/RouteNumber.ts` i test w `__tests__/RouteNumber.test.ts`, potem `npm test`.
2. **Nowe pole w encji i mapperze**, np. `vehicleCode` w `Departure`:
   `ZtmDepartureDto` (pole `vehicleCode?: number`) → `ZtmApiMapper.toDepartureEntity` → konstruktor `Departure` → wyświetlenie w `DepartureCard`.
3. **Zmiana sortowania w SQLite**: w `SqliteStopRepository.getFavorites` zmień `ORDER BY stopName` na `ORDER BY stopId DESC`.
4. **Nowy próg w `DepartureDelay`**, np. kategoria dla opóźnień od 10 min: zmiana typu `DelaySeverity`, konstruktora, stylu w `DelayHighlight` i testów.
