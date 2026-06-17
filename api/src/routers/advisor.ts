import { Router } from "express";
import { validateRequest } from "../middlewares/validateRequest";
import { upsertAdvisorSchema } from "../schemas/advisor";
import * as AdvisorController from "../controllers/advisor";

const router = Router();

router.get("/getAll", AdvisorController.getAll);
router.get("/getByRut/:rut", AdvisorController.getByRut);
router.post("/upsert", validateRequest(upsertAdvisorSchema), AdvisorController.upsert);
router.delete("/remove/:rut", AdvisorController.remove);

export default router;
