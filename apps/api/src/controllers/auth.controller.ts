import type { Request, Response } from "express";
import { getCurrentUser, login, registerCitizen } from "../services/auth.service.js";

export async function register(req: Request, res: Response) {
  const result = await registerCitizen(req.body);
  return res.status(201).json(result);
}

export async function signIn(req: Request, res: Response) {
  const result = await login(req.body);
  return res.json(result);
}

export async function me(req: Request, res: Response) {
  const result = await getCurrentUser(req.user!.id);
  return res.json({ user: result });
}
