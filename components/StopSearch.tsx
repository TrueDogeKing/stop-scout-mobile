import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Stop } from '@/src/domain/entities/Stop';

const MAX_RESULTS = 12;

export interface StopSearchProps {
  stops: Stop[];
  onSelect: (stop: Stop) => void;
}

/** Wyszukiwarka przystanków po nazwie lub numerze słupka (dane z cache SQLite). */
export function StopSearch({ stops, onSelect }: StopSearchProps) {
  const [query, setQuery] = useState('');

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q.length < 2) return [];
    return stops
      .filter((s) => s.stopName.toLowerCase().includes(q) || String(s.stopId) === q)
      .slice(0, MAX_RESULTS);
  }, [query, stops]);

  return (
    <View style={styles.wrapper}>
      <TextInput
        style={styles.input}
        value={query}
        onChangeText={setQuery}
        placeholder={stops.length ? `Szukaj wśród ${stops.length} przystanków…` : 'Ładowanie przystanków…'}
        editable={stops.length > 0}
        autoCorrect={false}
      />
      {results.length > 0 ? (
        <View style={styles.results}>
          {results.map((stop) => (
            <Pressable
              key={stop.stopId}
              style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
              onPress={() => {
                onSelect(stop);
                setQuery('');
              }}>
              <Text style={styles.rowName}>{stop.stopName}</Text>
              <Text style={styles.rowMeta}>
                #{stop.stopId}
                {stop.stopDesc && stop.stopDesc !== stop.stopName ? ` · ${stop.stopDesc}` : ''}
              </Text>
            </Pressable>
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { marginBottom: 12, zIndex: 10 },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    color: '#111827',
  },
  results: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    marginTop: 4,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    overflow: 'hidden',
  },
  row: { paddingHorizontal: 12, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  rowPressed: { backgroundColor: '#EFF6FF' },
  rowName: { fontSize: 15, fontWeight: '600', color: '#1F2937' },
  rowMeta: { fontSize: 12, color: '#6B7280', marginTop: 2 },
});

export default StopSearch;
