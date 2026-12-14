import * as Notifications from 'expo-notifications';
import {
  DarkTheme,
  DefaultTheme,
  type Href,
  type ImperativeRouter,
  Stack,
  ThemeProvider,
  useRouter,
} from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { Platform, useColorScheme } from 'react-native';

import { AnimatedSplashOverlay } from '@/components/animated-icon';

SplashScreen.preventAutoHideAsync();

export function routeToMissionScreen(
  response: Notifications.NotificationResponse,
  router: ImperativeRouter
) {
  const data = response.notification.request.content.data;
  if (typeof data?.screen === 'string' && data.screen.length > 0) {
    router.push(data.screen as Href);
    return;
  }
  router.push('/');
}

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const router = useRouter();

  useEffect(() => {
    let isMounted = true;

    if (Platform.OS !== 'web') {
      Notifications.getLastNotificationResponseAsync()
        .then((response) => {
          if (isMounted && response) {
            routeToMissionScreen(response, router);
          }
        })
        .catch(() => {});
    }

    const subscription = Notifications.addNotificationResponseReceivedListener((response) => {
      routeToMissionScreen(response, router);
    });

    return () => {
      isMounted = false;
      subscription.remove();
    };
  }, [router]);

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <AnimatedSplashOverlay />
      <Stack>
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="explore" options={{ title: 'Explore' }} />
        <Stack.Screen name="local" options={{ title: 'Local Notifications' }} />
      </Stack>
    </ThemeProvider>
  );
}
