import * as Notifications from 'expo-notifications';
import { useState } from 'react';
import { Alert, Platform, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

async function ensureNotificationPermission(): Promise<boolean> {
  if (Platform.OS === 'web') {
    Alert.alert('Unsupported', 'Local notifications are not supported on web.');
    return false;
  }

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'default',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      sound: 'default',
    });
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== 'granted') {
    Alert.alert('Permission Denied', 'Notification permission is required.');
    return false;
  }

  return true;
}

export async function scheduleDailyLunchReminder(): Promise<string | null> {
  const granted = await ensureNotificationPermission();
  if (!granted) return null;

  const id = await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Lunchtime Operative!',
      body: 'Your favorite Level 5 Seblak spot is open. Order now before it sells out!',
      sound: true,
      data: { promoCode: 'EATGOOD99', screen: '/local' },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour: 12,
      minute: 0,
    },
  });

  Alert.alert('Daily Lunch Reminder Set', 'Scheduled daily at 12:00.');
  return id;
}

export default function LocalNotificationsScreen() {
  const theme = useTheme();
  const [notificationId, setNotificationId] = useState<string | null>(null);

  async function scheduleStudyReminder() {
    const granted = await ensureNotificationPermission();
    if (!granted) return;

    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Study Session Reminder',
        body: 'Time to start your study session!',
        sound: true,
        data: { screen: '/local' },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: 10,
        repeats: false,
      },
    });

    setNotificationId(id);
    Alert.alert('Study Reminder Scheduled', `Notification ID: ${id}`);
  }

  async function completeMissionAndCancelAlert() {
    if (!notificationId) {
      Alert.alert('No Active Reminder', 'Schedule a study reminder first.');
      return;
    }

    await Notifications.cancelScheduledNotificationAsync(notificationId);
    setNotificationId(null);
    Alert.alert('Mission Aborted', 'Scheduled reminder has been canceled!');
  }

  return (
    <ScrollView
      style={[styles.scrollView, { backgroundColor: theme.background }]}
      contentContainerStyle={styles.contentContainer}>
      <ThemedView style={styles.container}>
        <ThemedText type="subtitle">Local Notifications</ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          Active Study Notification ID: {notificationId ?? 'None'}
        </ThemedText>

        <View style={styles.buttonGroup}>
          <TouchableOpacity
            style={[styles.button, { backgroundColor: '#208AEF' }]}
            onPress={scheduleDailyLunchReminder}
            activeOpacity={0.8}>
            <ThemedText type="smallBold" style={styles.buttonText}>
              Schedule Daily Lunch Reminder
            </ThemedText>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, { backgroundColor: '#16A34A' }]}
            onPress={scheduleStudyReminder}
            activeOpacity={0.8}>
            <ThemedText type="smallBold" style={styles.buttonText}>
              Schedule Study Reminder (10s)
            </ThemedText>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, { backgroundColor: '#DC2626' }]}
            onPress={completeMissionAndCancelAlert}
            activeOpacity={0.8}>
            <ThemedText type="smallBold" style={styles.buttonText}>
              Complete Mission & Cancel Alert
            </ThemedText>
          </TouchableOpacity>
        </View>
      </ThemedView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    padding: Spacing.four,
    alignItems: 'center',
  },
  container: {
    width: '100%',
    maxWidth: MaxContentWidth,
    gap: Spacing.three,
  },
  buttonGroup: {
    gap: Spacing.two,
    marginTop: Spacing.two,
  },
  button: {
    paddingVertical: Spacing.three,
    paddingHorizontal: Spacing.four,
    borderRadius: Spacing.three,
    alignItems: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
  },
});
