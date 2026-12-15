import type { ReactNode } from 'react'
import { Tabs } from 'expo-router'
import { StyleSheet, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { CoinsIcon, HelpIcon, ListIcon, SettingsIcon } from '../../components/TabBarIcons'
import { BRAND } from '../../types'

function TabIconWrap({ children }: { children: ReactNode }) {
  return <View style={styles.iconWrap}>{children}</View>
}

export default function TabsLayout() {
  const insets = useSafeAreaInsets()

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarStyle: {
          backgroundColor: BRAND.deep,
          borderTopWidth: 0,
          height: 62 + Math.max(insets.bottom, 8),
          paddingBottom: Math.max(insets.bottom, 8),
          paddingTop: 10,
          // Always above QR swipe content
          zIndex: 200,
          elevation: 24,
        },
        tabBarItemStyle: {
          justifyContent: 'center',
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Verkaufen',
          tabBarIcon: () => (
            <TabIconWrap>
              <CoinsIcon />
            </TabIconWrap>
          ),
          tabBarAccessibilityLabel: 'Verkaufen',
        }}
      />
      <Tabs.Screen
        name="log"
        options={{
          title: 'Kassenbuch',
          tabBarIcon: () => (
            <TabIconWrap>
              <ListIcon />
            </TabIconWrap>
          ),
          tabBarAccessibilityLabel: 'Kassenbuch',
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: 'Einstellungen',
          tabBarIcon: () => (
            <TabIconWrap>
              <SettingsIcon />
            </TabIconWrap>
          ),
          tabBarAccessibilityLabel: 'Einstellungen',
        }}
      />
      <Tabs.Screen
        name="help"
        options={{
          title: 'Hilfe',
          tabBarIcon: () => (
            <TabIconWrap>
              <HelpIcon />
            </TabIconWrap>
          ),
          tabBarAccessibilityLabel: 'Hilfe',
        }}
      />
    </Tabs>
  )
}

const styles = StyleSheet.create({
  iconWrap: {
    width: 48,
    height: 40,
    borderRadius: 10,
    backgroundColor: 'rgba(168,209,231,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
})
