import e from "express";
import {
  addSubscription,
  getAllSubscriptions,
  getSubscription,
  editSubscription,
  deleteSubscription,
  getLogo,
  getSortedSubscriptions
} from "../controllers/subscriptionController";
import { authMiddleware } from "../middleware/authMiddleware";
import { validate } from "../middleware/validateMiddleware";
import {
  subscriptionSchema,
  subscriptionIdSchema,
  sortQuerySchema,
  logoParamsSchema,
} from "../schemas/subscriptionSchemas";

const router = e.Router();

router.use(authMiddleware);

router.post("/", validate({ body: subscriptionSchema }), addSubscription);
router.get("/", getAllSubscriptions);
router.get("/sorted", validate({ query: sortQuerySchema }), getSortedSubscriptions)

router.get("/:id", validate({ params: subscriptionIdSchema }), getSubscription);
router.patch(
  "/:id",
  validate({ params: subscriptionIdSchema, body: subscriptionSchema }),
  editSubscription,
);
router.delete("/:id", validate({ params: subscriptionIdSchema }), deleteSubscription);
router.get("/logo/:name", validate({ params: logoParamsSchema }), getLogo);

export default router;
