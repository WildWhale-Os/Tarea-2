import { Router } from "express";
import { authenticate } from "../middlewares/auth";
import { authLimiter } from "../middlewares/rateLimiter";
import { validateRequest } from "../middlewares/validateRequest";
import { loginSchema } from "../schemas/auth";
import * as AuthController from "../controllers/auth";

const router = Router();

router.post("/login", authLimiter, validateRequest(loginSchema, "body"), AuthController.login);
router.post("/refresh", AuthController.refresh);
router.post("/logout", authenticate, AuthController.logout);
router.get("/me", authenticate, AuthController.me);

export default router;
