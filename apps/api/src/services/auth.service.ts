import { withTransaction } from "../config/database.js";
import {
  createCitizenUser,
  findUserByEmail,
  findUserById,
  type UserRecord,
} from "../repositories/user.repository.js";
import { signToken } from "../utils/jwt.js";
import { hashPassword, verifyPassword } from "../utils/password.js";
import { AppError } from "../utils/http-error.js";

function sanitizeUser(user: UserRecord) {
  return {
    id: user.id,
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    phone: user.phone,
    avatarUrl: user.avatarUrl,
    isActive: user.isActive,
    role: user.role,
    departmentId: user.departmentId,
    departmentName: user.departmentName,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

function buildAuthResponse(user: UserRecord) {
  return {
    token: signToken({
      sub: String(user.id),
      email: user.email,
      role: user.role,
      departmentId: user.departmentId,
    }),
    user: sanitizeUser(user),
  };
}

export async function registerCitizen(input: {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  phone?: string | null;
}) {
  const existingUser = await findUserByEmail(input.email);

  if (existingUser) {
    throw new AppError("An account with this email already exists", 409);
  }

  const user = await withTransaction((client) =>
    createCitizenUser(client, {
      firstName: input.firstName,
      lastName: input.lastName,
      email: input.email,
      passwordHash: hashPassword(input.password),
      phone: input.phone,
    }),
  );

  return buildAuthResponse(user);
}

export async function login(input: { email: string; password: string }) {
  const user = await findUserByEmail(input.email);

  if (!user || !user.isActive || !verifyPassword(input.password, user.passwordHash)) {
    throw new AppError("Invalid email or password", 401);
  }

  return buildAuthResponse(user);
}

export async function getCurrentUser(userId: number) {
  const user = await findUserById(userId);

  if (!user) {
    throw new AppError("User not found", 404);
  }

  return sanitizeUser(user);
}
