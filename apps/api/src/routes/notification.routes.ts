import { Router } from "express";
import { param } from "express-validator";
import {
  listNotifications,
  readNotification,
} from "../controllers/notification.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { validateRequest } from "../middleware/validate.middleware.js";
import { asyncHandler } from "../utils/async-handler.js";

export const notificationRouter = Router();

notificationRouter.use(authenticate);

notificationRouter.get("/", asyncHandler(listNotifications));

notificationRouter.patch(
  "/:id/read",
  [param("id").isInt({ min: 1 }), validateRequest],
  asyncHandler(readNotification),
);
