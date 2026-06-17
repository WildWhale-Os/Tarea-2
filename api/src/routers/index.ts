import { Router } from "express";
import authRouter from "./auth";
import clientRouter from "./client";
import supplierRouter from "./supplier";
import advisorRouter from "./advisor";

const router = Router();

router.use("/auth", authRouter);
router.use("/clients", clientRouter);
router.use("/suppliers", supplierRouter);
router.use("/advisors", advisorRouter);

export default router;
