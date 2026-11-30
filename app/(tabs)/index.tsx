import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { DepartureCard } from '@/components/DepartureCard';
import { formatClockTime } from '@/components/formatTime';
import { StopSearch } from '@/components/StopSearch';
import { container } from '@/src/di/container';
import { Departure } from '@/src/domain/entities/Departure';
import { Stop } from '@/src/domain/entities/Stop';
import { useStore } from '@/src/store/useStore';

const REFRESH_INTERVAL_MS = 30_000;

export default function HomeScreen() {
  const selectedStopId = useStore((s) => s.selectedStopId);
  const selectedStopName = useStore((s) => s.selectedStopName);
  const selectStop = useStore((s) => s.selectStop);
  const favoriteStops = useStore((s) => s.favoriteStops);
  const addFavoriteOptimistic = useStore((s) => s.addFavoriteOptimistic);
  const removeFavoriteOptimistic = useStore((s) => s.removeFavoriteOptimistic);

  const [stops, setStops] = useState<Stop[]>([]);
  const [stopsError, setStopsError] = useState<string | null>(null);
  // Wynik pamięta, dla którego słupka został pobrany: zmiana przystanku
  // automatycznie pokazuje spinner, bez resetowania stanu w efekcie.
  const [result, setResult] = useState<{
    stopId: number;
    departures: Departure[];
    error: string | null;
    updatedAt: Date | null;
  } | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const isCurrent = result?.stopId === selectedStopId;
  const loading = !isCurrent;
  const departures = isCurrent ? result.departures : [];
  const error = isCurrent ? result.error : null;
  const updatedAt = isCurrent ? result.updatedAt : null;

  // Przystanki: cache-first z SQLite, przy pierwszym uruchomieniu pobranie z ZTM.
  useEffect(() => {
    let cancelled = false;
    container.syncStopsUseCase
      .execute()
      .then((result) => !cancelled && setStops(result))
      .catch((e) => !cancelled && setStopsError(e instanceof Error ? e.message : String(e)));
    return () => {
      cancelled = true;
    };
  }, []);

  const loadDepartures = useCallback(async () => {
    const stopId = selectedStopId;
    try {
      const fresh = await container.liveDeparturesUseCase.execute(stopId);
      setResult({ stopId, departures: fresh, error: null, updatedAt: new Date() });
    } catch (e) {
      const message = e instanceof Error ? e.message : String(e);
      // przy błędzie odświeżenia zostawiamy ostatnią udaną listę
      setResult((prev) => ({
        stopId,
        departures: prev?.stopId === stopId ? prev.departures : [],
        error: message,
        updatedAt: prev?.stopId === stopId ? prev.updatedAt : null,
      }));
    }
  }, [selectedStopId]);

  // Odpytywanie API co 30 s (synchronizacja z systemem zewnętrznym). setState dzieje się
  // dopiero po await, ale reguła lintera tego nie rozróżnia.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadDepartures();
    const timer = setInterval(loadDepartures, REFRESH_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [loadDepartures]);

  const selectedStop = stops.find((s) => s.stopId === selectedStopId);
  const isFavorite = favoriteStops.some((s) => s.stopId === selectedStopId);

  const toggleFavorite = () => {
    const repo = container.stopRepository;
    if (isFavorite) {
      removeFavoriteOptimistic(selectedStopId, repo);
    } else if (selectedStop) {
      addFavoriteOptimistic(selectedStop, repo);
    }
  };

  return (
    <View style={styles.container}>
      <StopSearch stops={stops} onSelect={(stop) => selectStop(stop.stopId, stop.stopName)} />
      {stopsError ? <Text style={styles.error}>Przystanki: {stopsError}</Text> : null}

      <View style={styles.stopHeader}>
        <View style={{ flex: 1 }}>
          <Text style={styles.header} numberOfLines={1}>
            {selectedStopName}
          </Text>
          <Text style={styles.meta}>
            Słupek #{selectedStopId}
            {updatedAt ? ` · aktualizacja ${formatClockTime(updatedAt.toISOString())}` : ''}
          </Text>
        </View>
        <Pressable
          onPress={toggleFavorite}
          disabled={!isFavorite && !selectedStop}
          hitSlop={10}
          accessibilityLabel={isFavorite ? 'Usuń z ulubionych' : 'Dodaj do ulubionych'}>
          <Text style={[styles.star, isFavorite && styles.starActive]}>{isFavorite ? '★' : '☆'}</Text>
        </Pressable>
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      {loading ? (
        <ActivityIndicator style={{ marginTop: 32 }} size="large" color="#2563EB" />
      ) : (
        <FlatList
          data={departures}
          keyExtractor={(item, index) => `${item?.id ?? 'row'}-${index}`}
          renderItem={({ item }) => {
            if (!item) return null;
            return (
              <DepartureCard
                routeId={item.routeNumber.value}
                headsign={item.headsign}
                theoreticalTime={formatClockTime(item.theoreticalTime)}
                delayInSeconds={item.delay.seconds}
              />
            );
          }}
          refreshing={refreshing}
          onRefresh={() => {
            setRefreshing(true);
            loadDepartures().finally(() => setRefreshing(false));
          }}
          ListEmptyComponent={<Text style={styles.empty}>Brak odjazdów w najbliższym czasie.</Text>}
          contentContainerStyle={{ paddingBottom: 20 }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#F9FAFB' },
  stopHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  header: { fontSize: 20, fontWeight: 'bold', color: '#1F2937' },
  meta: { fontSize: 12, color: '#6B7280', marginTop: 2 },
  star: { fontSize: 30, color: '#9CA3AF', paddingHorizontal: 4 },
  starActive: { color: '#F59E0B' },
  error: { color: '#DC2626', marginBottom: 8 },
  empty: { textAlign: 'center', color: '#6B7280', marginTop: 32 },
});
