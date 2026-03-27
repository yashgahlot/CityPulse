import type { Request, Response } from "express";
import {
  getAnalytics,
  getDepartmentDirectory,
  getUserDirectory,
} from "../services/admin.service.js";

export async function analytics(_req: Request, res: Response) {
  const result = await getAnalytics();
  return res.json(result);
}

export async function users(_req: Request, res: Response) {
  const result = await getUserDirectory();
  return res.json({ data: result });
}

export async function departments(_req: Request, res: Response) {
  const result = await getDepartmentDirectory();
  return res.json({ data: result });
}
