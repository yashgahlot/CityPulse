import type { Request, Response } from "express";
import {
  getNotificationsForUser,
  markNotificationAsRead,
} from "../services/notification.service.js";

export async function listNotifications(req: Request, res: Response) {
  const data = await getNotificationsForUser(req.user!.id);
  return res.json({ data });
}

export async function readNotification(req: Request, res: Response) {
  const notification = await markNotificationAsRead(
    req.user!.id,
    Number(req.params.id),
  );

  return res.json(notification);
}
