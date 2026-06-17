import { Request, Response, NextFunction } from "express";
import * as SupplierService from "../services/supplier";
import { sendResponse } from "../utils/sendResponse";

export async function getAll(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    sendResponse(req, res, await SupplierService.getAll());
  } catch (err) {
    next(err);
  }
}

export async function getByRut(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    sendResponse(req, res, await SupplierService.getByRut(req.params.rut as string));
  } catch (err) {
    next(err);
  }
}

export async function upsert(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    sendResponse(req, res, await SupplierService.upsert(req.body), 201);
  } catch (err) {
    next(err);
  }
}

export async function remove(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    sendResponse(req, res, await SupplierService.remove(req.params.rut as string));
  } catch (err) {
    next(err);
  }
}
