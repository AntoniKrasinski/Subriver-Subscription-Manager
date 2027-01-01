import e from "express";
import {
  register,
  login,
  logout,
  refresh,
  me,
} from "../controllers/authController";
import { authMiddleware } from "../middleware/authMiddleware";
import { validate } from "../middleware/validateMiddleware";
import {
  loginLimiter,
  registerLimiter,
} from "../middleware/rateLimitMiddleware";
import { registerSchema, loginSchema } from "../schemas/authSchemas";

const router = e.Router();

router.post(
  "/register",
  registerLimiter,
  validate({ body: registerSchema }),
  register,
);

router.post("/login", loginLimiter, validate({ body: loginSchema }), login);

router.post("/logout",authMiddleware, logout);

router.post("/refresh", refresh);

router.get("/me", authMiddleware, me);

export default router;
