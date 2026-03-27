import { Router } from "express";
import { param } from "express-validator";
import {
  publicCatalog,
  publicTracking,
} from "../controllers/request.controller.js";
import { validateRequest } from "../middleware/validate.middleware.js";
import { asyncHandler } from "../utils/async-handler.js";

export const publicRouter = Router();

publicRouter.get("/catalog", asyncHandler(publicCatalog));

publicRouter.get(
  "/requests/:requestCode",
  [param("requestCode").trim().notEmpty(), validateRequest],
  asyncHandler(publicTracking),
);
