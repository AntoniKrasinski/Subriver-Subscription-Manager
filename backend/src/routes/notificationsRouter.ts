import e from "express";
import { authMiddleware } from "../middleware/authMiddleware";
import { getNotifications, readAllNotifications } from "../controllers/notificationController";

const router = e.Router();

router.use(authMiddleware);

router.get("/", getNotifications);

router.patch("/read-all", readAllNotifications);

export default router;
