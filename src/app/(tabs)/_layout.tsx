import { Tabs } from 'expo-router'
import { Text } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useApp } from '../../context/AppContext'
import { BRAND } from '../../types'

function TabLabel({ label, focused }: { label: string; focused: boolean }) {
  return (
    <Text
      style={{
        fontFamily: focused ? 'Sora_700Bold' : 'Sora_600SemiBold',
        fontSize: 11,
        color: focused ? BRAND.cerulean : 'rgba(255,255,255,0.55)',
      }}
    >
      {label}
    </Text>
  )
}

export default function TabsLayout() {
  const insets = useSafeAreaInsets()
  const { qrOpen } = useApp()

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: qrOpen
          ? { display: 'none' }
          : {
              backgroundColor: 'rgba(11,58,79,0.92)',
              borderTopColor: 'rgba(255,255,255,0.12)',
              height: 58 + insets.bottom,
              paddingBottom: Math.max(insets.bottom, 8),
              paddingTop: 8,
            },
        tabBarActiveTintColor: BRAND.cerulean,
        tabBarInactiveTintColor: 'rgba(255,255,255,0.55)',
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Verkaufen',
          tabBarLabel: ({ focused }) => <TabLabel label="Verkaufen" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="log"
        options={{
          title: 'Logbuch',
          tabBarLabel: ({ focused }) => <TabLabel label="Logbuch" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: 'Einstellungen',
          tabBarLabel: ({ focused }) => <TabLabel label="Einstellungen" focused={focused} />,
        }}
      />
    </Tabs>
  )
}
