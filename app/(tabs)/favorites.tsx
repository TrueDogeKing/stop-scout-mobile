import { useRouter } from 'expo-router';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { container } from '@/src/di/container';
import { useStore } from '@/src/store/useStore';

export default function FavoritesScreen() {
  const router = useRouter();
  const favoriteStops = useStore((s) => s.favoriteStops);
  const selectStop = useStore((s) => s.selectStop);
  const removeFavoriteOptimistic = useStore((s) => s.removeFavoriteOptimistic);

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Zapisane ulubione: {favoriteStops.length}</Text>
      <FlatList
        data={favoriteStops}
        keyExtractor={(item, index) => `${item?.stopId ?? 'fav'}-${index}`}
        renderItem={({ item }) => {
          if (!item) return null;
          return (
            <Pressable
              style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
              onPress={() => {
                selectStop(item.stopId, item.stopName);
                router.navigate('/');
              }}>
              <View style={{ flex: 1 }}>
                <Text style={styles.name}>{item.stopName}</Text>
                <Text style={styles.meta}>
                  Słupek #{item.stopId}
                  {item.notes ? ` · ${item.notes}` : ''}
                </Text>
              </View>
              <Pressable
                hitSlop={10}
                onPress={() => removeFavoriteOptimistic(item.stopId, container.stopRepository)}
                accessibilityLabel="Usuń z ulubionych">
                <Text style={styles.remove}>Usuń</Text>
              </Pressable>
            </Pressable>
          );
        }}
        ListEmptyComponent={
          <Text style={styles.empty}>
            Brak ulubionych. Dodaj przystanek gwiazdką na ekranie odjazdów.
          </Text>
        }
        contentContainerStyle={{ paddingBottom: 20 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#F9FAFB' },
  header: { fontSize: 20, fontWeight: 'bold', marginBottom: 16, color: '#1F2937' },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  cardPressed: { backgroundColor: '#EFF6FF' },
  name: { fontSize: 16, fontWeight: '700', color: '#1F2937' },
  meta: { fontSize: 13, color: '#6B7280', marginTop: 4 },
  remove: { color: '#DC2626', fontWeight: '600' },
  empty: { textAlign: 'center', color: '#6B7280', marginTop: 32 },
});
