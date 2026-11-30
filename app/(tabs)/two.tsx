import { ComponentType, Ref, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import WebView, { WebViewMessageEvent } from 'react-native-webview';
import type { WebViewProps } from 'react-native-webview/lib/WebView';

import { leafletHtml } from '@/components/map/leafletHtml';
import { container } from '@/src/di/container';
import { Stop } from '@/src/domain/entities/Stop';
import { Coordinates } from '@/src/domain/value-objects/Coordinates';
import { GeoBoundingBox } from '@/src/domain/value-objects/GeoBoundingBox';
import { useStore } from '@/src/store/useStore';

/** Metody WebView, z których korzystamy przez ref. */
interface WebViewHandle {
  injectJavaScript(script: string): void;
}

// Ogólna deklaracja typów biblioteki (WebView.d.ts) pomija `ref`, choć implementacje
// Android/iOS to forwardRef. Typujemy go jawnie zamiast wyłączać kontrolę typów.
const MapWebView = WebView as unknown as ComponentType<WebViewProps & { ref?: Ref<WebViewHandle> }>;

/** Bezpieczny limit pinezek, żeby WebView nie zwalniał przy gęstym centrum miasta. */
const MAX_MARKERS = 300;

interface MapMovedMessage {
  type: 'MAP_MOVED';
  bounds: { minLat: number; maxLat: number; minLon: number; maxLon: number };
  zoom: number;
}

interface AddFavoriteMessage {
  type: 'ADD_FAVORITE';
  stop: { stopId: number | string; name: string; lat: number | string; lon: number | string };
}

type MapMessage = MapMovedMessage | AddFavoriteMessage;

export default function MapTabScreen() {
  const webViewRef = useRef<WebViewHandle>(null);
  const [loadingLoc, setLoadingLoc] = useState(false);
  // numer ostatniego zapytania: odpowiedź na starsze przesunięcie mapy jest ignorowana
  const requestSeq = useRef(0);

  // Mapa czyta przystanki z SQLite; upewniamy się, że cache jest wypełniony.
  useEffect(() => {
    container.syncStopsUseCase.execute().catch((e) => console.error('Synchronizacja przystanków:', e));
  }, []);

  const inject = (js: string) => webViewRef.current?.injectJavaScript(`${js}; true;`);

  const handleMapMoved = async ({ bounds, zoom }: MapMovedMessage) => {
    const seq = ++requestSeq.current;
    const box = new GeoBoundingBox(bounds.minLat, bounds.maxLat, bounds.minLon, bounds.maxLon, zoom);

    if (!box.shouldRenderMarkers()) {
      inject(`window.renderStops([]); window.setHint(${JSON.stringify('Przybliż mapę, aby zobaczyć przystanki')})`);
      return;
    }

    const stops = await container.stopRepository.getStopsInBoundingBox(box);
    if (seq !== requestSeq.current) return;

    const payload = stops.slice(0, MAX_MARKERS).map((s) => ({
      stopId: s.stopId,
      name: s.stopName,
      lat: s.coordinates.latitude,
      lon: s.coordinates.longitude,
    }));
    // JSON.stringify daje poprawny literał JS, więc nazwy przystanków nie łamią składni
    inject(`window.renderStops(${JSON.stringify(payload)}); window.setHint(null)`);
  };

  const handleAddFavorite = ({ stop: raw }: AddFavoriteMessage) => {
    const stopEntity = new Stop(Number(raw.stopId), raw.name, new Coordinates(Number(raw.lat), Number(raw.lon)));
    useStore.getState().addFavoriteOptimistic(stopEntity, container.stopRepository);
    Alert.alert('Dodano', `Przystanek ${stopEntity.stopName} został dodany do ulubionych.`);
  };

  const handleWebViewMessage = (event: WebViewMessageEvent) => {
    let data: MapMessage;
    try {
      data = JSON.parse(event.nativeEvent.data);
    } catch (err) {
      console.error('Błąd parsowania wiadomości z WebView:', err);
      return;
    }

    try {
      if (data.type === 'MAP_MOVED') {
        handleMapMoved(data).catch((err) => console.error('Błąd odczytu przystanków z SQLite:', err));
      } else if (data.type === 'ADD_FAVORITE') {
        handleAddFavorite(data);
      }
    } catch (err) {
      // np. walidacja w Value Object odrzuciła dane z mapy
      console.error('Nieprawidłowe dane z WebView:', err);
    }
  };

  const handleCenterOnUser = async () => {
    setLoadingLoc(true);
    try {
      const coords = await container.locationService.getCurrentPosition();
      if (!coords) {
        Alert.alert(
          'Wymagane uprawnienia',
          'Aplikacja potrzebuje dostępu do lokalizacji, aby wskazać Twoją pozycję na mapie.'
        );
        return;
      }
      inject(`window.showUserLocation(${coords.latitude}, ${coords.longitude})`);
    } catch (error) {
      Alert.alert('Błąd GPS', 'Nie udało się pobrać aktualnej pozycji urządzenia.');
      console.error(error);
    } finally {
      setLoadingLoc(false);
    }
  };

  return (
    <View style={styles.container}>
      <MapWebView
        ref={webViewRef}
        originWhitelist={['*']}
        source={{ html: leafletHtml }}
        style={styles.map}
        onMessage={handleWebViewMessage}
      />
      <TouchableOpacity style={styles.fabButton} onPress={handleCenterOnUser} disabled={loadingLoc}>
        {loadingLoc ? (
          <ActivityIndicator color="#FFFFFF" size="small" />
        ) : (
          <Text style={styles.fabText}>📍 Zlokalizuj mnie</Text>
        )}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { width: '100%', height: '100%' },
  fabButton: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    backgroundColor: '#2563EB',
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingVertical: 12,
    elevation: 4,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  fabText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 14 },
});
