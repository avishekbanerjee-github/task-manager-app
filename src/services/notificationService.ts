import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

const ENABLE_TEST_REMINDER_MODE = true;

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export const initializeNotifications = async () => {
  const existingPermissions = await Notifications.getPermissionsAsync();
  let finalStatus = existingPermissions.status;

  if (finalStatus !== "granted") {
    const requestedPermissions = await Notifications.requestPermissionsAsync();
    finalStatus = requestedPermissions.status;
  }

  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("task-reminders", {
      name: "Task Reminders",
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: "#2563EB",
    });
  }

  return finalStatus === "granted";
};

const buildReminderDate = (dueDate: string) => {
  const reminderDate = new Date(dueDate);

  if (Number.isNaN(reminderDate.getTime())) {
    return null;
  }

  reminderDate.setHours(9, 0, 0, 0);

  if (reminderDate.getTime() <= Date.now()) {
    return null;
  }

  return reminderDate;
};

export const scheduleTaskReminder = async (
  taskId: string,
  title: string,
  dueDate: string,
) => {
  const hasPermission = await initializeNotifications();

  if (!hasPermission) {
    return null;
  }

  if (ENABLE_TEST_REMINDER_MODE) {
    return Notifications.scheduleNotificationAsync({
      content: {
        title: "Task Reminder",
        body: `Test reminder: ${title}`,
        data: { taskId },
        sound: true,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: 60,
        repeats: false,
      },
    });
  }

  const reminderDate = buildReminderDate(dueDate);

  if (!reminderDate) {
    return null;
  }

  return Notifications.scheduleNotificationAsync({
    content: {
      title: "Task Reminder",
      body: `Don't forget: ${title}`,
      data: { taskId },
      sound: true,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: reminderDate,
    },
  });
};

export const cancelTaskReminder = async (notificationId: string | null) => {
  if (!notificationId) {
    return;
  }

  await Notifications.cancelScheduledNotificationAsync(notificationId);
};
