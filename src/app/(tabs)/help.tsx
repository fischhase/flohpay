import { useEffect, useRef, useState } from 'react'
import {
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native'
import { useLocalSearchParams } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { TELLURION_DONATE } from '../../lib/donate'
import {
  copyDonateAsync,
  presentDonateChooser,
  shareDonateAsync,
} from '../../lib/donateActions'
import { formatIbanDisplay } from '../../lib/sepa'
import { Font } from '../../theme/fonts'
import { BRAND } from '../../types'

const FAQS: { q: string; a: string }[] = [
  {
    q: 'Wie bediene ich FlohPay?',
    a: 'Betrag eingeben und nach oben wischen öffnet den QR. Seitlich oder nach oben auf dem QR schließt den Verkauf ab; nach unten bricht ab, ohne ihn zu speichern.',
  },
  {
    q: 'Braucht der Käufer eine FlohPay-App?',
    a: 'Nein. Der Käufer scannt den SEPA-QR einfach mit der Banking-App und bestätigt die Überweisung.',
  },
  {
    q: 'Wohin geht das Geld?',
    a: 'Direkt auf die IBAN, die du in den Einstellungen hinterlegt hast. FlohPay speichert oder leitet keine Zahlungen weiter.',
  },
  {
    q: 'Was ist der Verwendungszweck?',
    a: 'Er erscheint als unstrukturierte Überweisungsnotiz (Remittance) in der Banking-App — z. B. „Flohmarkt Tisch 12“ — nicht als strukturierte Referenz.',
  },
  {
    q: 'Werden meine Daten in die Cloud geschickt?',
    a: 'Nein. Einstellungen und Kassenbuch bleiben lokal auf diesem Gerät. Es gibt keinen FlohPay-Server für deine Verkäufe.',
  },
  {
    q: 'Funktioniert das nur in Deutschland?',
    a: 'Der QR folgt dem EPC SEPA-Standard (EPC069-12). Er funktioniert mit SEPA-fähigen Banking-Apps im Euroraum — vorausgesetzt, die App des Käufers unterstützt SEPA-QR.',
  },
]

export default function HelpScreen() {
  const insets = useSafeAreaInsets()
  const params = useLocalSearchParams<{ donate?: string }>()
  const [copied, setCopied] = useState(false)
  const openedDonate = useRef(false)

  useEffect(() => {
    if (params.donate !== '1' || openedDonate.current) return
    openedDonate.current = true
    const t = setTimeout(() => presentDonateChooser(), 350)
    return () => clearTimeout(t)
  }, [params.donate])

  const shareDonate = () => void shareDonateAsync()

  const copyDonate = async () => {
    await copyDonateAsync()
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top + 16, paddingBottom: 32 },
      ]}
    >
      <Text style={styles.eyebrow}>Hilfe</Text>
      <Text style={styles.title}>Fragen & Kontakt</Text>

      <Text style={styles.section}>Was macht diese App</Text>
      <Text style={styles.body}>
        FlohPay hilft dir am Flohmarktstand, Beträge als SEPA-Überweisungs-QR zu zeigen.
        Der Käufer zahlt mit der eigenen Banking-App — du brauchst kein Kartenlesegerät und
        kein FlohPay-Konto. Verkäufe kannst du im Kassenbuch lokal nachhalten.
      </Text>

      <Text style={styles.section}>App unterstützen</Text>
      <Text style={styles.body}>
        FlohPay ist kostenlos. Wenn du magst, kannst du Tellurion per SEPA unterstützen —
        auf demselben Gerät: Daten teilen oder in die Zwischenablage kopieren und in der
        Banking-App einfügen (kein QR).
      </Text>
      <Text style={styles.donateMeta}>
        Empfänger: {TELLURION_DONATE.accountHolder}
        {'\n'}
        IBAN: {formatIbanDisplay(TELLURION_DONATE.iban)}
        {'\n'}
        Zweck: {TELLURION_DONATE.purpose}
      </Text>
      <View style={styles.donateRow}>
        <Pressable style={[styles.secondaryBtn, styles.donateBtn]} onPress={shareDonate}>
          <Text style={styles.secondaryBtnText}>Teilen</Text>
        </Pressable>
        <Pressable
          style={[styles.secondaryBtn, styles.donateBtn]}
          onPress={() => void copyDonate()}
        >
          <Text style={styles.secondaryBtnText}>{copied ? 'Kopiert' : 'Kopieren'}</Text>
        </Pressable>
      </View>

      <Text style={styles.section}>Häufige Fragen</Text>
      {FAQS.map((item) => (
        <View key={item.q} style={styles.faq}>
          <Text style={styles.faqQ}>{item.q}</Text>
          <Text style={styles.faqA}>{item.a}</Text>
        </View>
      ))}

      <Text style={styles.section}>Kontakt</Text>
      <Text style={styles.body}>Fragen oder Feedback? Schreib uns per E-Mail.</Text>
      <Pressable
        style={styles.secondaryBtn}
        onPress={() => void Linking.openURL('mailto:support@tellurion.de')}
        accessibilityRole="link"
        accessibilityLabel="E-Mail an support@tellurion.de"
      >
        <Text style={styles.secondaryBtnText}>support@tellurion.de</Text>
      </Pressable>
    </ScrollView>
  )
}

const tintFill = 'rgba(62,177,229,0.2)'

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: 'transparent' },
  content: { paddingHorizontal: 20 },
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
    marginBottom: 8,
    fontFamily: Font.bold,
    fontSize: 30,
    color: BRAND.deep,
  },
  section: {
    marginTop: 22,
    marginBottom: 10,
    fontFamily: Font.bold,
    fontSize: 13,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    color: BRAND.deep,
  },
  body: {
    fontFamily: Font.regular,
    fontSize: 16,
    lineHeight: 24,
    color: BRAND.deep,
  },
  donateMeta: {
    marginTop: 10,
    fontFamily: Font.regular,
    fontSize: 14,
    lineHeight: 22,
    color: 'rgba(11,58,79,0.78)',
  },
  donateRow: { flexDirection: 'row', gap: 10, marginTop: 12 },
  donateBtn: { flex: 1 },
  secondaryBtn: {
    marginTop: 12,
    minHeight: 48,
    borderRadius: 999,
    backgroundColor: tintFill,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  secondaryBtnText: {
    fontFamily: Font.semiBold,
    fontSize: 15,
    color: BRAND.deep,
  },
  faq: {
    marginBottom: 14,
    paddingBottom: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(11,58,79,0.18)',
  },
  faqQ: {
    fontFamily: Font.semiBold,
    fontSize: 16,
    color: BRAND.deep,
    marginBottom: 6,
  },
  faqA: {
    fontFamily: Font.regular,
    fontSize: 15,
    lineHeight: 22,
    color: 'rgba(11,58,79,0.78)',
  },
})
