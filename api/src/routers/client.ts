import { Router } from "express";
import { validateRequest } from "../middlewares/validateRequest";
import { upsertClientSchema } from "../schemas/client";
import * as ClientController from "../controllers/client";

const router = Router();

router.get("/getAll", ClientController.getAll);
router.get("/getByRut/:rut", ClientController.getByRut);
router.post("/upsert", validateRequest(upsertClientSchema), ClientController.upsert);
router.delete("/remove/:rut", ClientController.remove);

export default router;
