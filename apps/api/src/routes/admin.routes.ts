import { Router } from "express";
import {
  analytics,
  departments,
  users,
} from "../controllers/admin.controller.js";
import {
  authenticate,
  requireRoles,
} from "../middleware/auth.middleware.js";
import { asyncHandler } from "../utils/async-handler.js";

export const adminRouter = Router();

adminRouter.use(authenticate, requireRoles("admin"));

adminRouter.get("/analytics", asyncHandler(analytics));
adminRouter.get("/users", asyncHandler(users));
adminRouter.get("/departments", asyncHandler(departments));
