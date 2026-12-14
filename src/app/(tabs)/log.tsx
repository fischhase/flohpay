import { FlatList, StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useApp } from '../../context/AppContext'
import { formatEuro, formatTimeDe, isSameLocalDay } from '../../lib/money'
import { BRAND } from '../../types'

export default function LogScreen() {
  const insets = useSafeAreaInsets()
  const { sales } = useApp()
  const today = sales
    .filter((s) => isSameLocalDay(s.timestamp))
    .sort((a, b) => b.timestamp.localeCompare(a.timestamp))
  const sum = today.reduce((acc, s) => acc + s.amount, 0)

  return (
    <View style={[styles.wrap, { paddingTop: insets.top + 16 }]}>
      <Text style={styles.eyebrow}>Logbuch</Text>
      <Text style={styles.title}>Heute am Stand</Text>
      <Text style={styles.sub}>Nur heutige Verkäufe — lokal auf diesem Gerät.</Text>

      <View style={styles.summary}>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryLabel}>Verkäufe</Text>
          <Text style={styles.summaryValue}>{today.length}</Text>
        </View>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryLabel}>Summe</Text>
          <Text style={styles.summaryValue}>{formatEuro(sum)}</Text>
        </View>
      </View>

      <FlatList
        data={today}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingBottom: 24 }}
        ListEmptyComponent={
          <Text style={styles.empty}>
            Noch keine Verkäufe heute. Tippe einen Betrag und wische zum QR.
          </Text>
        }
        renderItem={({ item }) => (
          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text style={styles.amount}>{formatEuro(item.amount)}</Text>
              <Text style={styles.purpose}>{item.purpose || '—'}</Text>
            </View>
            <Text style={styles.time}>{formatTimeDe(item.timestamp)}</Text>
          </View>
        )}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: { flex: 1, paddingHorizontal: 20 },
  eyebrow: {
    fontFamily: 'Sora_700Bold',
    fontSize: 12,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: BRAND.white,
    opacity: 0.85,
  },
  title: {
    marginTop: 4,
    fontFamily: 'Fraunces_700Bold',
    fontSize: 30,
    color: BRAND.white,
  },
  sub: {
    marginTop: 6,
    marginBottom: 16,
    fontFamily: 'Sora_400Regular',
    color: 'rgba(255,255,255,0.75)',
  },
  summary: { flexDirection: 'row', gap: 18, marginBottom: 8 },
  summaryItem: {
    flex: 1,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(255,255,255,0.25)',
    paddingTop: 10,
  },
  summaryLabel: {
    fontFamily: 'Sora_600SemiBold',
    fontSize: 12,
    textTransform: 'uppercase',
    color: 'rgba(255,255,255,0.65)',
  },
  summaryValue: {
    marginTop: 4,
    fontFamily: 'Fraunces_700Bold',
    fontSize: 28,
    color: BRAND.white,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(255,255,255,0.18)',
    gap: 12,
  },
  amount: { fontFamily: 'Sora_700Bold', color: BRAND.white, fontSize: 16 },
  purpose: {
    marginTop: 2,
    fontFamily: 'Sora_400Regular',
    color: 'rgba(255,255,255,0.7)',
  },
  time: { fontFamily: 'Sora_400Regular', color: 'rgba(255,255,255,0.55)' },
  empty: {
    marginTop: 20,
    fontFamily: 'Sora_400Regular',
    color: 'rgba(255,255,255,0.75)',
    lineHeight: 22,
  },
})
