import { Request, Response, NextFunction } from "express";
import * as ClientService from "../services/client";
import { sendResponse } from "../utils/sendResponse";

export async function getAll(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    sendResponse(req, res, await ClientService.getAll());
  } catch (err) {
    next(err);
  }
}

export async function getByRut(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    sendResponse(req, res, await ClientService.getByRut(req.params.rut as string));
  } catch (err) {
    next(err);
  }
}

export async function upsert(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    sendResponse(req, res, await ClientService.upsert(req.body), 201);
  } catch (err) {
    next(err);
  }
}

export async function remove(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    sendResponse(req, res, await ClientService.remove(req.params.rut as string));
  } catch (err) {
    next(err);
  }
}
