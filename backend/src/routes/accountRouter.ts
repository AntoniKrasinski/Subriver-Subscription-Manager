import e from "express";

import { deleteAccount, changeName } from "../controllers/accountControler";
import { authMiddleware } from "../middleware/authMiddleware";
import { validate } from "../middleware/validateMiddleware";
import { changeNameSchema } from "../schemas/accountSchemas";

const router = e.Router();

router.use(authMiddleware)

router.delete("/", deleteAccount)

router.patch("/name", validate({ body: changeNameSchema }), changeName)

export default router;
