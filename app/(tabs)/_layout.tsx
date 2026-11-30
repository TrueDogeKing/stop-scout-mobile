import { SymbolView } from 'expo-symbols';
import { Tabs } from 'expo-router';
import { Pressable, Text } from 'react-native';

import Colors from '@/constants/Colors';
import { useClientOnlyValue } from '@/components/useClientOnlyValue';
import { useColorScheme } from '@/components/useColorScheme';
import { useStore } from '@/src/store/useStore';

function LogoutButton() {
  const logout = useStore((s) => s.logout);
  const username = useStore((s) => s.username);
  return (
    <Pressable onPress={logout} style={{ marginRight: 15 }} accessibilityLabel="Wyloguj">
      {({ pressed }) => (
        <Text style={{ color: '#2563EB', fontWeight: '600', opacity: pressed ? 0.5 : 1 }}>
          Wyloguj {username ? `(${username})` : ''}
        </Text>
      )}
    </Pressable>
  );
}

export default function TabLayout() {
  const colorScheme = useColorScheme();

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Colors[colorScheme].tint,
        // Disable the static render of the header on web
        // to prevent a hydration error in React Navigation v6.
        headerShown: useClientOnlyValue(false, true),
        headerRight: () => <LogoutButton />,
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Odjazdy',
          tabBarIcon: ({ color }) => (
            <SymbolView
              name={{ ios: 'bus', android: 'directions_bus', web: 'directions_bus' }}
              tintColor={color}
              size={28}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="favorites"
        options={{
          title: 'Ulubione',
          tabBarIcon: ({ color }) => (
            <SymbolView name={{ ios: 'star', android: 'star', web: 'star' }} tintColor={color} size={28} />
          ),
        }}
      />
      <Tabs.Screen
        name="two"
        options={{
          title: 'Mapa',
          tabBarIcon: ({ color }) => (
            <SymbolView name={{ ios: 'map', android: 'map', web: 'map' }} tintColor={color} size={28} />
          ),
        }}
      />
    </Tabs>
  );
}
