import type { Request, Response } from "express";
import {
  addComment,
  assignRequest,
  changeRequestStatus,
  createRequest,
  getCatalog,
  getPublicTracking,
  getRequest,
  getRequestList,
} from "../services/request.service.js";

function getSingleParam(value: string | string[]) {
  return Array.isArray(value) ? value[0] : value;
}

export async function publicCatalog(_req: Request, res: Response) {
  const result = await getCatalog();
  return res.json(result);
}

export async function publicTracking(req: Request, res: Response) {
  const result = await getPublicTracking(getSingleParam(req.params.requestCode));
  return res.json(result);
}

export async function list(req: Request, res: Response) {
  const result = await getRequestList(req.user!, req.query as Record<string, string>);
  return res.json(result);
}

export async function detail(req: Request, res: Response) {
  const result = await getRequest(getSingleParam(req.params.id), req.user!);
  return res.json(result);
}

export async function create(req: Request, res: Response) {
  const imageUrl = req.file ? `/uploads/${req.file.filename}` : null;
  const result = await createRequest(req.user!, {
    ...req.body,
    categoryId: Number(req.body.categoryId),
    latitude: req.body.latitude ? Number(req.body.latitude) : null,
    longitude: req.body.longitude ? Number(req.body.longitude) : null,
    imageUrl,
  });

  return res.status(201).json(result);
}

export async function updateStatus(req: Request, res: Response) {
  const result = await changeRequestStatus(
    req.user!,
    getSingleParam(req.params.id),
    req.body,
  );
  return res.json(result);
}

export async function reassign(req: Request, res: Response) {
  const result = await assignRequest(req.user!, getSingleParam(req.params.id), {
    departmentId: Number(req.body.departmentId),
    assignedTo: req.body.assignedTo ? Number(req.body.assignedTo) : null,
  });

  return res.json(result);
}

export async function comment(req: Request, res: Response) {
  const imageUrl = req.file ? `/uploads/${req.file.filename}` : null;
  const result = await addComment(req.user!, getSingleParam(req.params.id), {
    body: req.body.body,
    imageUrl,
    isInternal: req.body.isInternal === "true" || req.body.isInternal === true,
  });

  return res.status(201).json(result);
}
