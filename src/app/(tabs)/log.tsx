import { useMemo, useState } from 'react'
import {
  Alert,
  FlatList,
  Pressable,
  Share,
  StyleSheet,
  Text,
  View,
} from 'react-native'
import Svg, { Path } from 'react-native-svg'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useApp } from '../../context/AppContext'
import {
  formatDayLabelDe,
  formatEuro,
  formatTimeDe,
  localDayKey,
} from '../../lib/money'
import { Font } from '../../theme/fonts'
import { BRAND } from '../../types'

export default function LogScreen() {
  const insets = useSafeAreaInsets()
  const { sales, deleteSale, clearAllSales } = useApp()

  /** Newest-first list of days that actually have sales. */
  const daysWithSales = useMemo(() => {
    const keys = new Set(sales.map((s) => localDayKey(s.timestamp)))
    return Array.from(keys).sort((a, b) => b.localeCompare(a))
  }, [sales])

  const todayKey = localDayKey(new Date())
  /** User selection; may be stale after deletes — resolved against daysWithSales below. */
  const [selectedDayKey, setSelectedDayKey] = useState(
    () => daysWithSales[0] ?? todayKey,
  )

  const dayKey =
    daysWithSales.length === 0
      ? todayKey
      : daysWithSales.includes(selectedDayKey)
        ? selectedDayKey
        : daysWithSales[0]

  const dayIndex = daysWithSales.indexOf(dayKey)
  const canPrev = dayIndex >= 0 && dayIndex < daysWithSales.length - 1
  const canNext = dayIndex > 0

  const daySales = useMemo(
    () =>
      sales
        .filter((s) => localDayKey(s.timestamp) === dayKey)
        .sort((a, b) => b.timestamp.localeCompare(a.timestamp)),
    [sales, dayKey],
  )
  const sum = daySales.reduce((acc, s) => acc + s.amount, 0)

  const goPrev = () => {
    if (!canPrev) return
    setSelectedDayKey(daysWithSales[dayIndex + 1])
  }

  const goNext = () => {
    if (!canNext) return
    setSelectedDayKey(daysWithSales[dayIndex - 1])
  }

  const shareDay = async () => {
    const lines = [
      `FlohPay Kassenbuch — ${formatDayLabelDe(dayKey)}`,
      `Verkäufe: ${daySales.length}`,
      `Summe: ${formatEuro(sum)}`,
      '',
      ...daySales.map(
        (s) => `${formatTimeDe(s.timestamp)}  ${formatEuro(s.amount)}  ${s.purpose || '—'}`,
      ),
    ]
    try {
      await Share.share({
        message: lines.join('\n'),
        title: 'Kassenbuch teilen',
      })
    } catch {
      // dismissed
    }
  }

  const confirmDeleteOne = (id: string) => {
    Alert.alert('Eintrag löschen?', 'Dieser Verkauf wird entfernt.', [
      { text: 'Abbrechen', style: 'cancel' },
      { text: 'Löschen', style: 'destructive', onPress: () => deleteSale(id) },
    ])
  }

  const confirmClearAll = () => {
    Alert.alert(
      'Alle löschen?',
      'Alle Verkäufe auf diesem Gerät werden unwiderruflich gelöscht.',
      [
        { text: 'Abbrechen', style: 'cancel' },
        { text: 'Alle löschen', style: 'destructive', onPress: () => clearAllSales() },
      ],
    )
  }

  const showPager = daysWithSales.length > 1

  return (
    <View style={[styles.wrap, { paddingTop: insets.top + 16 }]}>
      <View style={styles.headerRow}>
        <View style={{ flex: 1 }}>
          <Text style={styles.eyebrow}>Kassenbuch</Text>
          <Text style={styles.title}>{formatDayLabelDe(dayKey)}</Text>
        </View>
        <Pressable
          style={styles.iconBtn}
          onPress={() => void shareDay()}
          accessibilityRole="button"
          accessibilityLabel="Kassenbuch teilen"
        >
          <ShareIcon />
        </Pressable>
      </View>

      {showPager ? (
        <View style={styles.pager}>
          <Pressable
            style={[styles.pagerBtn, !canPrev && styles.pagerBtnDisabled]}
            disabled={!canPrev}
            onPress={goPrev}
            accessibilityRole="button"
            accessibilityLabel="Älterer Tag mit Verkäufen"
          >
            <Text style={[styles.pagerChevron, !canPrev && styles.pagerDisabledText]}>‹</Text>
          </Pressable>
          <Text style={styles.pagerLabel}>{formatDayLabelDe(dayKey)}</Text>
          <Pressable
            style={[styles.pagerBtn, !canNext && styles.pagerBtnDisabled]}
            disabled={!canNext}
            onPress={goNext}
            accessibilityRole="button"
            accessibilityLabel="Neuerer Tag mit Verkäufen"
          >
            <Text style={[styles.pagerChevron, !canNext && styles.pagerDisabledText]}>›</Text>
          </Pressable>
        </View>
      ) : null}

      <Text style={styles.sub}>Nur lokale Verkäufe auf diesem Gerät.</Text>

      <View style={styles.summary}>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryLabel}>Verkäufe</Text>
          <Text style={styles.summaryValue}>{daySales.length}</Text>
        </View>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryLabel}>Summe</Text>
          <Text style={styles.summaryValue}>{formatEuro(sum)}</Text>
        </View>
      </View>

      <FlatList
        data={daySales}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingBottom: 24 }}
        ListEmptyComponent={
          <Text style={styles.empty}>
            Noch keine Verkäufe. Betrag angeben und nach oben wischen.
          </Text>
        }
        renderItem={({ item }) => (
          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text style={styles.amount}>{formatEuro(item.amount)}</Text>
              <Text style={styles.purpose}>{item.purpose || '—'}</Text>
            </View>
            <Text style={styles.time}>{formatTimeDe(item.timestamp)}</Text>
            <Pressable
              style={styles.trashBtn}
              onPress={() => confirmDeleteOne(item.id)}
              accessibilityRole="button"
              accessibilityLabel="Eintrag löschen"
            >
              <TrashIcon />
            </Pressable>
          </View>
        )}
      />

      <Pressable style={styles.clearBtn} onPress={confirmClearAll}>
        <Text style={styles.clearBtnText}>Alle löschen</Text>
      </Pressable>
    </View>
  )
}

function ShareIcon() {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 3v10M12 3l-3.5 3.5M12 3l3.5 3.5M5 13v5a2 2 0 002 2h10a2 2 0 002-2v-5"
        stroke={BRAND.deep}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  )
}

function TrashIcon() {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
      <Path
        d="M4 7h16M9 7V5a1 1 0 011-1h4a1 1 0 011 1v2M6 7l1 12a2 2 0 002 2h6a2 2 0 002-2l1-12"
        stroke={BRAND.deep}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  )
}

const tintFill = 'rgba(62,177,229,0.2)'

const styles = StyleSheet.create({
  wrap: { flex: 1, paddingHorizontal: 20 },
  headerRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  eyebrow: {
    fontFamily: Font.bold,
    fontSize: 12,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: BRAND.deep,
    opacity: 0.85,
  },
  title: {
    marginTop: 4,
    fontFamily: Font.bold,
    fontSize: 28,
    color: BRAND.deep,
  },
  iconBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: tintFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pager: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  pagerBtn: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: tintFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pagerBtnDisabled: { opacity: 0.35 },
  pagerChevron: {
    fontFamily: Font.bold,
    fontSize: 26,
    color: BRAND.deep,
    lineHeight: 28,
  },
  pagerDisabledText: { color: 'rgba(11,58,79,0.4)' },
  pagerLabel: {
    flex: 1,
    textAlign: 'center',
    fontFamily: Font.semiBold,
    fontSize: 16,
    color: BRAND.deep,
  },
  sub: {
    marginTop: 8,
    marginBottom: 12,
    fontFamily: Font.regular,
    color: 'rgba(11,58,79,0.72)',
  },
  summary: { flexDirection: 'row', gap: 18, marginBottom: 8 },
  summaryItem: {
    flex: 1,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(11,58,79,0.25)',
    paddingTop: 10,
  },
  summaryLabel: {
    fontFamily: Font.semiBold,
    fontSize: 12,
    textTransform: 'uppercase',
    color: 'rgba(11,58,79,0.65)',
  },
  summaryValue: {
    marginTop: 4,
    fontFamily: Font.serifBold,
    fontSize: 28,
    color: BRAND.deep,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(11,58,79,0.18)',
    gap: 10,
  },
  amount: { fontFamily: Font.bold, color: BRAND.deep, fontSize: 16 },
  purpose: {
    marginTop: 2,
    fontFamily: Font.regular,
    color: 'rgba(11,58,79,0.7)',
  },
  time: { fontFamily: Font.regular, color: 'rgba(11,58,79,0.55)' },
  trashBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  empty: {
    marginTop: 20,
    fontFamily: Font.regular,
    color: 'rgba(11,58,79,0.75)',
    lineHeight: 22,
  },
  clearBtn: {
    marginBottom: 8,
    minHeight: 48,
    borderRadius: 999,
    backgroundColor: tintFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  clearBtnText: {
    fontFamily: Font.semiBold,
    color: BRAND.deep,
    fontSize: 15,
  },
})
