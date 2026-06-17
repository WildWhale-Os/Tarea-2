import { Router } from "express";
import { validateRequest } from "../middlewares/validateRequest";
import { upsertSupplierSchema } from "../schemas/supplier";
import * as SupplierController from "../controllers/supplier";

const router = Router();

router.get("/getAll", SupplierController.getAll);
router.get("/getByRut/:rut", SupplierController.getByRut);
router.post("/upsert", validateRequest(upsertSupplierSchema), SupplierController.upsert);
router.delete("/remove/:rut", SupplierController.remove);

export default router;
