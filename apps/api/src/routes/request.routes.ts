import { Router } from "express";
import { body, param, query } from "express-validator";
import {
  comment,
  create,
  detail,
  list,
  reassign,
  updateStatus,
} from "../controllers/request.controller.js";
import {
  authenticate,
  requireRoles,
  requireStaffAccess,
} from "../middleware/auth.middleware.js";
import { upload } from "../middleware/upload.middleware.js";
import { validateRequest } from "../middleware/validate.middleware.js";
import { asyncHandler } from "../utils/async-handler.js";

export const requestRouter = Router();

requestRouter.use(authenticate);

requestRouter.get(
  "/",
  [
    query("page").optional().isInt({ min: 1 }),
    query("limit").optional().isInt({ min: 1, max: 50 }),
    validateRequest,
  ],
  asyncHandler(list),
);

requestRouter.get(
  "/:id",
  [param("id").trim().notEmpty(), validateRequest],
  asyncHandler(detail),
);

requestRouter.post(
  "/",
  requireRoles("citizen"),
  upload.single("image"),
  [
    body("title")
      .trim()
      .isLength({ min: 5, max: 160 })
      .withMessage("Title must be between 5 and 160 characters."),
    body("description")
      .trim()
      .isLength({ min: 10 })
      .withMessage("Description must be at least 10 characters long."),
    body("categoryId")
      .isInt({ min: 1 })
      .withMessage("Please select a service category."),
    body("priority")
      .optional()
      .isIn(["low", "medium", "high"])
      .withMessage("Priority must be low, medium, or high."),
    body("addressLine")
      .trim()
      .isLength({ min: 5 })
      .withMessage("Address or nearest landmark must be at least 5 characters."),
    body("latitude")
      .optional({ values: "falsy" })
      .isFloat({ min: -90, max: 90 })
      .withMessage("Latitude must be between -90 and 90."),
    body("longitude")
      .optional({ values: "falsy" })
      .isFloat({ min: -180, max: 180 })
      .withMessage("Longitude must be between -180 and 180."),
    body().custom((_, { req }) => {
      const hasLatitude = Boolean(req.body.latitude);
      const hasLongitude = Boolean(req.body.longitude);

      if (hasLatitude !== hasLongitude) {
        throw new Error("Enter both latitude and longitude, or leave both blank.");
      }

      return true;
    }),
    validateRequest,
  ],
  asyncHandler(create),
);

requestRouter.patch(
  "/:id/status",
  requireStaffAccess,
  [
    param("id").trim().notEmpty(),
    body("status").isIn(["submitted", "assigned", "in_progress", "resolved", "closed"]),
    body("resolutionSummary").optional().trim().isLength({ max: 400 }),
    validateRequest,
  ],
  asyncHandler(updateStatus),
);

requestRouter.patch(
  "/:id/assign",
  requireStaffAccess,
  [
    param("id").trim().notEmpty(),
    body("departmentId").isInt({ min: 1 }),
    body("assignedTo").optional({ values: "falsy" }).isInt({ min: 1 }),
    validateRequest,
  ],
  asyncHandler(reassign),
);

requestRouter.post(
  "/:id/comments",
  upload.single("image"),
  [
    param("id").trim().notEmpty(),
    body("body").trim().isLength({ min: 2, max: 1000 }),
    body("isInternal").optional().isBoolean(),
    validateRequest,
  ],
  asyncHandler(comment),
);
