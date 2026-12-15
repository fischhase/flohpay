import { useState } from 'react'
import {
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native'
import * as ImagePicker from 'expo-image-picker'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useApp } from '../../context/AppContext'
import { formatIbanDisplay } from '../../lib/sepa'
import { BRAND, DEMO_SETTINGS, type Settings } from '../../types'

const BG_PRESETS = ['#A8D1E7', '#3EB1E5', '#0B3A4F', '#1677A0', '#1FA6A0', '#2B6CB0']

export default function SettingsScreen() {
  const insets = useSafeAreaInsets()
  const { settings, setSettings, setPurpose } = useApp()
  const [customColor, setCustomColor] = useState(settings.theme.backgroundColor)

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

  const pickImage = async (field: 'avatarUri' | 'customLogoUri' | 'backgroundImageUri') => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.8,
      allowsEditing: true,
      aspect: field === 'avatarUri' ? [1, 1] : undefined,
    })
    if (result.canceled || !result.assets[0]?.uri) return
    const uri = result.assets[0].uri
    if (field === 'backgroundImageUri') {
      update({ theme: { ...settings.theme, backgroundImageUri: uri } }, false)
    } else if (field === 'customLogoUri') {
      update({ customLogoUri: uri, logoMode: 'custom' })
    } else {
      update({ avatarUri: uri })
    }
  }

  const resetDemo = () => {
    Alert.alert('Beispieldaten laden?', 'Deine aktuellen Einstellungen werden überschrieben.', [
      { text: 'Abbrechen', style: 'cancel' },
      {
        text: 'Laden',
        onPress: () => {
          setSettings({ ...DEMO_SETTINGS, theme: { ...DEMO_SETTINGS.theme } })
          setPurpose(DEMO_SETTINGS.purposeTemplate)
          setCustomColor(DEMO_SETTINGS.theme.backgroundColor)
        },
      },
    ])
  }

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
          onPress={() => update({ logoMode: 'custom' }, false)}
        />
      </View>
      {settings.logoMode === 'custom' ? (
        <Pressable style={styles.fileBtn} onPress={() => void pickImage('customLogoUri')}>
          <Text style={styles.fileBtnText}>
            {settings.customLogoUri ? 'Logo ersetzen' : 'Logo hochladen'}
          </Text>
        </Pressable>
      ) : (
        <Image source={require('../../../assets/flohpay-brand-logo.png')} style={styles.logoPreview} />
      )}
      {settings.logoMode === 'custom' && settings.customLogoUri ? (
        <Image source={{ uri: settings.customLogoUri }} style={styles.logoPreview} />
      ) : null}

      <Text style={styles.section}>Avatar / Foto</Text>
      <Pressable style={styles.fileBtn} onPress={() => void pickImage('avatarUri')}>
        <Text style={styles.fileBtnText}>
          {settings.avatarUri ? 'Foto ersetzen' : 'Foto hochladen'}
        </Text>
      </Pressable>
      {settings.avatarUri ? (
        <View style={styles.avatarRow}>
          <Image source={{ uri: settings.avatarUri }} style={styles.avatar} />
          <Pressable onPress={() => update({ avatarUri: null }, false)}>
            <Text style={styles.link}>Entfernen</Text>
          </Pressable>
        </View>
      ) : null}

      <Text style={styles.section}>Theme</Text>
      <Text style={styles.themeHint}>Hintergrundfarbe</Text>
      <View style={styles.swatches}>
        {BG_PRESETS.map((c) => (
          <Pressable
            key={c}
            onPress={() => {
              setCustomColor(c)
              update({ theme: { ...settings.theme, backgroundColor: c } }, false)
            }}
            style={[
              styles.swatch,
              { backgroundColor: c },
              settings.theme.backgroundColor.toLowerCase() === c.toLowerCase() && styles.swatchActive,
            ]}
            accessibilityLabel={`Farbe ${c}`}
          />
        ))}
      </View>
      <FieldLabel>Eigene Farbe (Hex)</FieldLabel>
      <TextInput
        style={styles.input}
        value={customColor}
        autoCapitalize="characters"
        autoCorrect={false}
        onChangeText={setCustomColor}
        onEndEditing={() => {
          const hex = customColor.trim()
          if (/^#?[0-9A-Fa-f]{6}$/.test(hex)) {
            const normalized = hex.startsWith('#') ? hex : `#${hex}`
            setCustomColor(normalized)
            update({ theme: { ...settings.theme, backgroundColor: normalized } }, false)
          }
        }}
        placeholder="#3EB1E5"
        placeholderTextColor="rgba(11,58,79,0.35)"
      />

      <Text style={[styles.themeHint, { marginTop: 12 }]}>Hintergrundbild</Text>
      <Pressable style={styles.fileBtn} onPress={() => void pickImage('backgroundImageUri')}>
        <Text style={styles.fileBtnText}>
          {settings.theme.backgroundImageUri ? 'Bild ersetzen' : 'Bild wählen'}
        </Text>
      </Pressable>
      {settings.theme.backgroundImageUri ? (
        <Pressable
          onPress={() =>
            update({ theme: { ...settings.theme, backgroundImageUri: null } }, false)
          }
        >
          <Text style={styles.link}>Hintergrundbild entfernen</Text>
        </Pressable>
      ) : null}

      <Pressable style={[styles.fileBtn, { marginTop: 22 }]} onPress={resetDemo}>
        <Text style={styles.fileBtnText}>Beispieldaten erneut laden</Text>
      </Pressable>
    </ScrollView>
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

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: 'transparent' },
  content: { paddingHorizontal: 20 },
  eyebrow: {
    fontFamily: 'Sora_700Bold',
    fontSize: 12,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: BRAND.deep,
    opacity: 0.85,
  },
  title: {
    marginTop: 4,
    fontFamily: 'Fraunces_700Bold',
    fontSize: 30,
    color: BRAND.deep,
  },
  sub: {
    marginTop: 6,
    marginBottom: 14,
    fontFamily: 'Sora_400Regular',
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
  demoText: { color: BRAND.deep, fontFamily: 'Sora_600SemiBold', fontSize: 13 },
  label: {
    marginTop: 12,
    marginBottom: 6,
    fontFamily: 'Sora_600SemiBold',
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
    fontFamily: 'Sora_400Regular',
    fontSize: 16,
  },
  section: {
    marginTop: 22,
    marginBottom: 10,
    fontFamily: 'Sora_700Bold',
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
    backgroundColor: 'rgba(255,255,255,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  choiceActive: { backgroundColor: BRAND.deep, borderColor: BRAND.deep },
  choiceText: { color: BRAND.deep, fontFamily: 'Sora_600SemiBold', fontSize: 13 },
  choiceTextActive: { color: BRAND.white },
  fileBtn: {
    minHeight: 48,
    borderRadius: 999,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: BRAND.deep,
    backgroundColor: 'rgba(255,255,255,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  fileBtnText: { color: BRAND.deep, fontFamily: 'Sora_600SemiBold' },
  logoPreview: {
    width: 64,
    height: 64,
    borderRadius: 32,
    marginTop: 4,
    backgroundColor: BRAND.cerulean,
  },
  avatarRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 8 },
  avatar: { width: 56, height: 56, borderRadius: 28 },
  link: {
    color: BRAND.deep,
    fontFamily: 'Sora_600SemiBold',
    textDecorationLine: 'underline',
    marginTop: 6,
  },
  themeHint: {
    fontFamily: 'Sora_400Regular',
    color: 'rgba(11,58,79,0.72)',
    marginBottom: 8,
  },
  swatches: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 8 },
  swatch: { width: 40, height: 40, borderRadius: 20, borderWidth: 2, borderColor: 'transparent' },
  swatchActive: { borderColor: BRAND.deep },
})
