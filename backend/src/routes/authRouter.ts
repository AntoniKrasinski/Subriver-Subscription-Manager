import e from "express";
import {
  register,
  login,
  logout,
  refresh,
  me,
} from "../controllers/authController";
import { authMiddleware } from "../middleware/authMiddleware";

const router = e.Router();

router.post("/register", register);

router.post("/login", login);

router.post("/logout",authMiddleware, logout);

router.post("/refresh", refresh);

router.get("/me", authMiddleware, me);

export default router;
