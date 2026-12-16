import { db } from "../prisma/db.ts";
import bcrypt from "bcryptjs";
import { generateJWT } from "../utils/generateJWT.ts";
import { generateRT } from "../utils/generateRT.ts";
import { type Response, type Request } from "express";
import { clearCookies } from "./authController.ts";

export const deleteAccount = async (req: Request, res: Response) => {
  const { id: userId } = req.user;
  try {
    await db.transaction(async (tx) => {
      await tx.orm.public.User.where({ id: userId }).delete();
      await tx.orm.public.RefreshToken.where({ userId }).deleteAll();
      await tx.orm.public.UserPreferences.where({ userId }).deleteAll();
      await tx.orm.public.SubscriptionsHistory.where({ userId }).deleteAll();
      await tx.orm.public.Subscription.where({ userId }).deleteAll();
    });

    await clearCookies(res);

    res.status(200).json({
      status: "success",
      message: "Account successfully deleted",
    });
  } catch (error) {
    return res.status(500).json({
      error: "Failed to delate account.",
    });
  }
};

export const changeName = async (req: Request, res: Response) => {
  const { newUserName } = req.body;
  const { id: userId } = req.user;
  await db.orm.public.User.where({ id: userId }).update({
    name: newUserName,
  });

  res.status(200).json({
    status: "success",
    message: "Name successfully changed.",
  });
};
