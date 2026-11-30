import { StyleSheet, Text, View } from 'react-native';

import { RouteNumber } from '@/src/domain/value-objects/RouteNumber';
import { DelayHighlight } from './DelayHighlight';

export interface DepartureCardProps {
  routeId: number | string;
  headsign: string;
  theoreticalTime: string;
  delayInSeconds: number | null | undefined;
}

export function DepartureCard({ routeId, headsign, theoreticalTime, delayInSeconds }: DepartureCardProps) {
  const route = new RouteNumber(routeId);

  return (
    <View style={styles.cardContainer}>
      <View style={[styles.routeBadge, route.isNightLine() ? styles.nightBadge : null]}>
        <Text style={styles.routeText}>{route.value}</Text>
      </View>
      <View style={styles.infoContainer}>
        <Text style={styles.headsign} numberOfLines={1}>
          {headsign || 'Brak kierunku'}
        </Text>
        <View style={styles.detailsRow}>
          <Text style={styles.timeText}>Plan: {theoreticalTime || '--:--'}</Text>
          <DelayHighlight delayInSeconds={delayInSeconds} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  cardContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
    marginBottom: 10,
  },
  routeBadge: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#2563EB',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  nightBadge: { backgroundColor: '#1E1B4B' },
  routeText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 15 },
  infoContainer: { flex: 1 },
  headsign: { fontSize: 16, fontWeight: '700', color: '#1F2937' },
  detailsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
  },
  timeText: { fontSize: 13, color: '#6B7280' },
});

export default DepartureCard;
