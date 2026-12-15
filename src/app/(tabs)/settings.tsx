import {
  ActionSheetIOS,
  Alert,
  Image,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native'
import * as ImagePicker from 'expo-image-picker'
import Svg, { Path } from 'react-native-svg'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useApp } from '../../context/AppContext'
import { formatIbanDisplay } from '../../lib/sepa'
import { Font, STORE_URLS } from '../../theme/fonts'
import { BRAND, DEMO_SETTINGS, type Settings } from '../../types'

const brandLogoAsset = require('../../../assets/flohpay-brand-logo.png')

export default function SettingsScreen() {
  const insets = useSafeAreaInsets()
  const { settings, setSettings, setPurpose } = useApp()

  const update = (partial: Partial<Settings>, clearDemo = true) => {
    const next: Settings = {
      ...settings,
      ...partial,
      theme: partial.theme ? { ...settings.theme, ...partial.theme } : settings.theme,
      isDemoData: clearDemo ? false : (partial.isDemoData ?? settings.isDemoData),
    }
    setSettings(next)
    if (partial.purposeTemplate != null) setPurpose(partial.purposeTemplate)
  }

  const setAvatarFromUri = (uri: string) => update({ avatarUri: uri })

  const pickAvatarLibrary = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.8,
      allowsEditing: true,
      aspect: [1, 1],
    })
    if (result.canceled || !result.assets[0]?.uri) return
    setAvatarFromUri(result.assets[0].uri)
  }

  const takeAvatarPhoto = async () => {
    const perm = await ImagePicker.requestCameraPermissionsAsync()
    if (!perm.granted) {
      Alert.alert('Kamera', 'Bitte Kamerazugriff in den Systemeinstellungen erlauben.')
      return
    }
    const result = await ImagePicker.launchCameraAsync({
      quality: 0.8,
      allowsEditing: true,
      aspect: [1, 1],
    })
    if (result.canceled || !result.assets[0]?.uri) return
    setAvatarFromUri(result.assets[0].uri)
  }

  const pickAvatar = () => {
    if (Platform.OS === 'ios') {
      ActionSheetIOSSafe({
        options: ['Abbrechen', 'Foto aufnehmen', 'Mediathek'],
        cancelButtonIndex: 0,
        onSelect: (i) => {
          if (i === 1) void takeAvatarPhoto()
          if (i === 2) void pickAvatarLibrary()
        },
      })
      return
    }
    Alert.alert('Avatar / Foto', undefined, [
      { text: 'Abbrechen', style: 'cancel' },
      { text: 'Kamera', onPress: () => void takeAvatarPhoto() },
      { text: 'Mediathek', onPress: () => void pickAvatarLibrary() },
    ])
  }

  const pickLogo = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.8,
      allowsEditing: true,
    })
    if (result.canceled || !result.assets[0]?.uri) return
    update({ customLogoUri: result.assets[0].uri, logoMode: 'custom' })
  }

  const onEigenesLogo = () => {
    if (settings.logoMode !== 'custom') {
      update({ logoMode: 'custom' }, false)
    }
    void pickLogo()
  }

  const resetDemo = () => {
    Alert.alert('Zurücksetzen?', 'Deine aktuellen Einstellungen werden überschrieben.', [
      { text: 'Abbrechen', style: 'cancel' },
      {
        text: 'Zurücksetzen',
        onPress: () => {
          setSettings({ ...DEMO_SETTINGS, theme: { ...DEMO_SETTINGS.theme } })
          setPurpose(DEMO_SETTINGS.purposeTemplate)
        },
      },
    ])
  }

  const shareApp = async () => {
    try {
      await Share.share({
        message: `FlohPay — Flohmarkt-Zahlungen per SEPA-QR.\n${STORE_URLS.website}`,
        title: 'FlohPay teilen',
      })
    } catch {
      // dismissed
    }
  }

  const openUrl = (url: string) => {
    void Linking.openURL(url)
  }

  const logoPreviewSource =
    settings.logoMode === 'custom' && settings.customLogoUri
      ? { uri: settings.customLogoUri }
      : brandLogoAsset

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top + 16, paddingBottom: 32 },
      ]}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.eyebrow}>Einstellungen</Text>
      <Text style={styles.title}>Dein Stand</Text>
      <Text style={styles.sub}>Alles bleibt lokal auf diesem Gerät.</Text>

      {settings.isDemoData ? (
        <View style={styles.demoBanner}>
          <Text style={styles.demoText}>
            Beispieldaten — bitte durch deine echten Bankdaten ersetzen.
          </Text>
        </View>
      ) : null}

      <FieldLabel>Verkäufername</FieldLabel>
      <TextInput
        style={styles.input}
        value={settings.sellerName}
        onChangeText={(sellerName) => update({ sellerName })}
        placeholder="Name"
        placeholderTextColor="rgba(11,58,79,0.35)"
      />

      <FieldLabel>Kontoinhaber (falls anders)</FieldLabel>
      <TextInput
        style={styles.input}
        value={settings.accountHolder}
        onChangeText={(accountHolder) => update({ accountHolder })}
        placeholder="Optional"
        placeholderTextColor="rgba(11,58,79,0.35)"
      />

      <FieldLabel>IBAN</FieldLabel>
      <TextInput
        style={styles.input}
        value={settings.iban}
        autoCapitalize="characters"
        autoCorrect={false}
        onChangeText={(raw) =>
          update({ iban: formatIbanDisplay(raw.replace(/[^a-zA-Z0-9]/g, '')) })
        }
        placeholder="DE00 …"
        placeholderTextColor="rgba(11,58,79,0.35)"
      />

      <FieldLabel>Vorlage Verwendungszweck</FieldLabel>
      <TextInput
        style={styles.input}
        value={settings.purposeTemplate}
        maxLength={140}
        onChangeText={(purposeTemplate) => update({ purposeTemplate })}
      />

      <Text style={styles.section}>QR-Logo (Mitte)</Text>
      <View style={styles.row}>
        <Choice
          active={settings.logoMode === 'brand'}
          label="FlohPay-Logo"
          onPress={() => update({ logoMode: 'brand' }, false)}
        />
        <Choice
          active={settings.logoMode === 'custom'}
          label="Eigenes Logo"
          onPress={onEigenesLogo}
        />
      </View>
      <View style={styles.logoPreviewWrap}>
        <Image source={logoPreviewSource} style={styles.logoPreview} />
      </View>

      <Text style={styles.section}>Avatar / Foto</Text>
      <View style={styles.avatarPreviewRow}>
        <View style={styles.avatarFrame}>
          {settings.avatarUri ? (
            <Image source={{ uri: settings.avatarUri }} style={styles.avatarImg} />
          ) : (
            <Text style={styles.avatarPlaceholder}>Foto</Text>
          )}
        </View>
        <View style={styles.avatarActions}>
          <Pressable style={styles.secondaryBtn} onPress={pickAvatar}>
            <Text style={styles.secondaryBtnText}>Foto wählen</Text>
          </Pressable>
          {settings.avatarUri ? (
            <Pressable
              style={styles.trashBtn}
              onPress={() => update({ avatarUri: null }, false)}
              accessibilityRole="button"
              accessibilityLabel="Avatar entfernen"
            >
              <TrashIcon />
            </Pressable>
          ) : null}
        </View>
      </View>

      <Text style={styles.section}>App</Text>
      <View style={styles.appRow}>
        <Pressable style={[styles.secondaryBtn, styles.appBtn]} onPress={() => void shareApp()}>
          <Text style={styles.secondaryBtnText}>Teilen</Text>
        </Pressable>
        {Platform.OS === 'ios' ? (
          <Pressable
            style={[styles.secondaryBtn, styles.appBtn]}
            onPress={() => openUrl(STORE_URLS.ios)}
          >
            <Text style={styles.secondaryBtnText}>App Store</Text>
          </Pressable>
        ) : null}
        {Platform.OS === 'android' ? (
          <Pressable
            style={[styles.secondaryBtn, styles.appBtn]}
            onPress={() => openUrl(STORE_URLS.android)}
          >
            <Text style={styles.secondaryBtnText}>Play</Text>
          </Pressable>
        ) : null}
      </View>

      <Text style={styles.section}>Impressum</Text>
      <Pressable onPress={() => openUrl(STORE_URLS.website)}>
        <Text style={styles.legal}>TELLURION</Text>
        <Text style={styles.legalLink}>www.tellurion.de</Text>
      </Pressable>

      <Text style={styles.section}>Datenschutz</Text>
      <Text style={styles.legal}>Keine Informationen verlassen das Smartphone.</Text>

      <Pressable style={[styles.secondaryBtn, { marginTop: 22 }]} onPress={resetDemo}>
        <Text style={styles.secondaryBtnText}>Zurücksetzen</Text>
      </Pressable>
    </ScrollView>
  )
}

function ActionSheetIOSSafe({
  options,
  cancelButtonIndex,
  onSelect,
}: {
  options: string[]
  cancelButtonIndex: number
  onSelect: (index: number) => void
}) {
  ActionSheetIOS.showActionSheetWithOptions(
    { options, cancelButtonIndex },
    (buttonIndex) => {
      if (buttonIndex == null || buttonIndex === cancelButtonIndex) return
      onSelect(buttonIndex)
    },
  )
}

function FieldLabel({ children }: { children: string }) {
  return <Text style={styles.label}>{children}</Text>
}

function Choice({
  active,
  label,
  onPress,
}: {
  active: boolean
  label: string
  onPress: () => void
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.choice, active && styles.choiceActive]}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
    >
      <Text style={[styles.choiceText, active && styles.choiceTextActive]}>{label}</Text>
    </Pressable>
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
    fontFamily: Font.bold,
    fontSize: 30,
    color: BRAND.deep,
  },
  sub: {
    marginTop: 6,
    marginBottom: 14,
    fontFamily: Font.regular,
    color: 'rgba(11,58,79,0.72)',
  },
  demoBanner: {
    marginBottom: 12,
    padding: 10,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.55)',
    borderWidth: 1,
    borderColor: BRAND.deep,
  },
  demoText: { color: BRAND.deep, fontFamily: Font.semiBold, fontSize: 13 },
  label: {
    marginTop: 12,
    marginBottom: 6,
    fontFamily: Font.semiBold,
    fontSize: 12,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    color: 'rgba(11,58,79,0.7)',
  },
  input: {
    minHeight: 48,
    borderRadius: 14,
    paddingHorizontal: 14,
    backgroundColor: BRAND.white,
    borderWidth: 1.5,
    borderColor: BRAND.deep,
    color: BRAND.deep,
    fontFamily: Font.regular,
    fontSize: 16,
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
  row: { flexDirection: 'row', gap: 8, marginBottom: 10 },
  choice: {
    flex: 1,
    minHeight: 44,
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: BRAND.deep,
    backgroundColor: tintFill,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  choiceActive: { backgroundColor: BRAND.deep, borderColor: BRAND.deep },
  choiceText: { color: BRAND.deep, fontFamily: Font.semiBold, fontSize: 13 },
  choiceTextActive: { color: BRAND.white },
  secondaryBtn: {
    minHeight: 48,
    borderRadius: 999,
    backgroundColor: tintFill,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 14,
  },
  secondaryBtnText: { color: BRAND.deep, fontFamily: Font.semiBold, fontSize: 14 },
  logoPreviewWrap: { alignItems: 'center', marginTop: 4, marginBottom: 4 },
  logoPreview: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: BRAND.cerulean,
  },
  avatarPreviewRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  avatarFrame: {
    width: 88,
    height: 88,
    borderRadius: 44,
    borderWidth: 5,
    borderColor: BRAND.white,
    backgroundColor: 'rgba(255,255,255,0.55)',
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarImg: { width: '100%', height: '100%' },
  avatarPlaceholder: {
    fontFamily: Font.semiBold,
    color: 'rgba(11,58,79,0.45)',
    fontSize: 13,
  },
  avatarActions: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
  trashBtn: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: tintFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  appRow: { flexDirection: 'row', gap: 10 },
  appBtn: { flex: 1, paddingHorizontal: 8 },
  legal: {
    fontFamily: Font.regular,
    color: BRAND.deep,
    fontSize: 15,
    lineHeight: 22,
  },
  legalLink: {
    fontFamily: Font.semiBold,
    color: BRAND.mid,
    fontSize: 15,
    textDecorationLine: 'underline',
    marginTop: 2,
  },
})
