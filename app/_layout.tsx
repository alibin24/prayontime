import { useEffect } from 'react';
import { View } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useFonts } from 'expo-font';
import {
  Amiri_400Regular, Amiri_700Bold,
} from '@expo-google-fonts/amiri';
import {
  Inter_400Regular, Inter_500Medium, Inter_700Bold,
} from '@expo-google-fonts/inter';
import * as Notifications from 'expo-notifications';

import { ThemeProvider, useTheme } from '@/theme/ThemeProvider';
import {
  handleActionResponse, setupCategoriesAndChannels,
} from '@/lib/notifications';
import { autoProcessMissed } from '@/lib/qada';
import { recomputeStreak } from '@/lib/streak';

export const unstable_settings = {
  anchor: '(tabs)',
};

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Amiri_400Regular,
    Amiri_700Bold,
    Inter_400Regular,
    Inter_500Medium,
    Inter_700Bold,
  });

  useEffect(() => {
    (async () => {
      try {
        await setupCategoriesAndChannels();
        await autoProcessMissed();
        await recomputeStreak();
      } catch {
        // Don't block app startup on these background init tasks.
      }
    })();

    const sub = Notifications.addNotificationResponseReceivedListener((response) => {
      handleActionResponse(response).catch(() => {});
    });
    Notifications.getLastNotificationResponseAsync()
      .then((resp) => { if (resp) handleActionResponse(resp).catch(() => {}); })
      .catch(() => {});
    return () => sub.remove();
  }, []);

  if (!fontsLoaded) return <View />;

  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <Shell />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

function Shell() {
  const { scheme, colors } = useTheme();
  return (
    <>
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.background },
          headerTintColor: colors.text,
          contentStyle: { backgroundColor: colors.background },
          headerTitleStyle: { fontFamily: 'Amiri_700Bold' },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="donate"
          options={{ title: 'Support the developer', presentation: 'modal' }}
        />
        <Stack.Screen
          name="day-detail"
          options={{ title: 'Day detail', presentation: 'modal' }}
        />
        <Stack.Screen
          name="qada"
          options={{ title: 'Make up prayers', presentation: 'modal' }}
        />
      </Stack>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
    </>
  );
}
