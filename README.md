# Stop Scout

Aplikacja mobilna (React Native + Expo SDK 58) z odjazdami ZTM Gdańsk na żywo, wyszukiwarką przystanków, ulubionymi i mapą Leaflet z GPS. Projekt semestralny z przedmiotu „Zaawansowane projektowanie aplikacji mobilnych” (2026/27).

Architektura i odpowiedzi na pytania z obrony: [docs/ARCHITEKTURA.md](docs/ARCHITEKTURA.md).

## Uruchomienie

```bash
npm install
npx expo start        # zeskanuj QR w Expo Go (telefon w tej samej sieci)
npm test              # testy Jest
npx tsc --noEmit      # kontrola typów
npm run lint
```

Podgląd w przeglądarce (`npx expo start --web`) działa dla logowania, listy i ulubionych. Dwie rzeczy działają tylko na telefonie:
- odjazdy na żywo: serwer `ckan2.multimediagdansk.pl` nie wysyła nagłówków CORS, więc przeglądarka blokuje zapytanie;
- mapa: `react-native-webview` nie ma implementacji web.

## Build APK (EAS, w chmurze)

```bash
npm install -g eas-cli
eas login
eas build -p android --profile preview
```

Po zakończeniu EAS pokazuje link i kod QR do pobrania pliku `.apk`. Zainstalowana aplikacja działa bez serwera Metro.

## Oddawanie etapów

Archiwum ZIP bez `node_modules` i `.expo`, nazwa wg wzoru `EtapN_Imie_Nazwisko_NrIndeksu.zip`, plus zrzuty ekranu z telefonu. W Etapie III dodatkowo wynik `npm test`, plik `.apk` (lub link) i zrzut z procesu budowania EAS.
