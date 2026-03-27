import { validationResult } from "express-validator";
import type { NextFunction, Request, Response } from "express";
import { AppError } from "../utils/http-error.js";

export function validateRequest(
  req: Request,
  _res: Response,
  next: NextFunction,
) {
  const result = validationResult(req);

  if (!result.isEmpty()) {
    return next(new AppError("Validation failed", 422, result.array()));
  }

  return next();
}
