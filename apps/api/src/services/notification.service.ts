import {
  createNotifications,
  listNotificationsByUserId,
  markNotificationRead,
} from "../repositories/notification.repository.js";
import { AppError } from "../utils/http-error.js";

export async function getNotificationsForUser(userId: number) {
  return listNotificationsByUserId(userId);
}

export async function markNotificationAsRead(userId: number, notificationId: number) {
  const notification = await markNotificationRead(userId, notificationId);

  if (!notification) {
    throw new AppError("Notification not found", 404);
  }

  return notification;
}

export async function queueNotifications(
  client: Parameters<typeof createNotifications>[0],
  input: Parameters<typeof createNotifications>[1],
) {
  return createNotifications(client, input);
}
