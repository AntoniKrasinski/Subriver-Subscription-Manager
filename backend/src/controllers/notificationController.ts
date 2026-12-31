import type { Request, Response } from "express";
import { db } from "../prisma/db";

export const getNotifications = async (req: Request, res: Response) => {
  const { id: userId } = req.user;

  const notifications = await db.orm.public.Notification.where({ userId })
    .orderBy((n) => n.createdAt.desc())
    .limit(5)
    .all();

  res.status(200).json({ status: "success", data: { notifications } });
};

export const readAllNotifications = async (req: Request, res: Response) => {
  const { id: userId } = req.user;

  await db.orm.public.Notification.where({ userId, isRead: false }).updateAll({
    isRead: true,
  });

  res.status(200).json({ status: "success", data: null });
};
