import { Alert, Share } from 'react-native'
import * as Clipboard from 'expo-clipboard'
import { router } from 'expo-router'
import { buildDonateHumanText } from './donate'

/** Same Share sheet as Hilfe „Teilen“. */
export async function shareDonateAsync(): Promise<void> {
  try {
    await Share.share({
      message: buildDonateHumanText(),
      title: 'FlohPay unterstützen',
    })
  } catch {
    // dismissed
  }
}

/** Same copy path as Hilfe „Kopieren“. */
export async function copyDonateAsync(): Promise<void> {
  await Clipboard.setStringAsync(buildDonateHumanText())
  Alert.alert(
    'Kopiert',
    'Überweisungsdaten und EPC-Text sind in der Zwischenablage — in der Banking-App einfügen.',
  )
}

/** Chooser matching the Spenden / App-unterstützen buttons (Teilen + Kopieren). */
export function presentDonateChooser(): void {
  Alert.alert(
    'App unterstützen',
    'Überweisungsdaten teilen oder in die Zwischenablage kopieren — dann in der Banking-App einfügen.',
    [
      { text: 'Abbrechen', style: 'cancel' },
      { text: 'Kopieren', onPress: () => void copyDonateAsync() },
      { text: 'Teilen', onPress: () => void shareDonateAsync() },
    ],
  )
}

/**
 * Open Hilfe and surface the same donate actions as the Spenden buttons.
 * Used by milestone Alert „Unterstützen“ and notification taps.
 */
export function openDonateFlow(): void {
  try {
    router.push('/(tabs)/help?donate=1')
  } catch {
    presentDonateChooser()
  }
}
