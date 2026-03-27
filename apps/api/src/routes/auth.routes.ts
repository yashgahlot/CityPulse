import { Router } from "express";
import { body } from "express-validator";
import { me, register, signIn } from "../controllers/auth.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { validateRequest } from "../middleware/validate.middleware.js";
import { asyncHandler } from "../utils/async-handler.js";

export const authRouter = Router();

authRouter.post(
  "/register",
  [
    body("firstName").trim().isLength({ min: 2, max: 80 }),
    body("lastName").trim().isLength({ min: 2, max: 80 }),
    body("email").trim().isEmail(),
    body("password").isLength({ min: 8 }),
    body("phone").optional().trim().isLength({ min: 7, max: 30 }),
    validateRequest,
  ],
  asyncHandler(register),
);

authRouter.post(
  "/login",
  [
    body("email").trim().isEmail(),
    body("password").isLength({ min: 8 }),
    validateRequest,
  ],
  asyncHandler(signIn),
);

authRouter.get("/me", authenticate, asyncHandler(me));
