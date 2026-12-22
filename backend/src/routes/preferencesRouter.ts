import e from "express";
import { authMiddleware } from "../middleware/authMiddleware";
import {
  setPreferences,
  getPreferences,
  editPreferences,
} from "../controllers/preferencesController";
import { validate } from "../middleware/validateMiddleware";
import { preferencesSchema } from "../schemas/preferencesSchemas";

const router = e.Router();

router.use(authMiddleware);

router.get("/", getPreferences);

router.post("/", validate({ body: preferencesSchema }), setPreferences);

router.patch("/", validate({ body: preferencesSchema }), editPreferences);

export default router;
