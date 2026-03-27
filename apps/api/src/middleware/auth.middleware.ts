import type { NextFunction, Request, Response } from "express";
import { AppError } from "../utils/http-error.js";
import { verifyToken } from "../utils/jwt.js";

const STAFF_ROLES = ["admin", "staff"] as const;

export function authenticate(
  req: Request,
  _res: Response,
  next: NextFunction,
) {
  const authorization = req.headers.authorization;

  if (!authorization?.startsWith("Bearer ")) {
    return next(new AppError("Authentication required", 401));
  }

  try {
    const token = authorization.replace("Bearer ", "");
    const payload = verifyToken(token);

    req.user = {
      id: Number(payload.sub),
      email: payload.email,
      role: payload.role,
      departmentId:
        payload.departmentId === null || payload.departmentId === undefined
          ? null
          : Number(payload.departmentId),
    };

    return next();
  } catch (_error) {
    return next(new AppError("Invalid or expired token", 401));
  }
}

export function requireRoles(...roles: Array<Express.AuthUser["role"]>) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new AppError("Authentication required", 401));
    }

    if (!roles.includes(req.user.role)) {
      return next(new AppError("You do not have access to this resource", 403));
    }

    return next();
  };
}

export function requireStaffAccess(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  return requireRoles(...STAFF_ROLES)(req, res, next);
}
