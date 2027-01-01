import { db } from "../prisma/db.ts";
import bcrypt from "bcryptjs";
import { generateJWT } from "../utils/generateJWT.ts";
import { generateRT, findRefreshToken } from "../utils/generateRT.ts";
import { type Response, type Request } from "express";

export const clearCookies = (res: Response) => {
  res.cookie("jwt", "", {
    httpOnly: true,
    expires: new Date(0),
  });
  res.cookie("refreshToken", "", {
    httpOnly: true,
    expires: new Date(0),
  });
};

export const register = async (req: Request, res: Response) => {
  const { name, email, password } = req.body;

  const isEmailTaken = await db.orm.public.User.where({ email: email }).first();
  if (isEmailTaken) {
    return res
      .status(400)
      .json({ error: "User with this email already exists." });
  }
  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(password, salt);

  try {
    const user = await db.transaction(async (tx) => {
      const user = await tx.orm.public.User.create({
        name,
        email,
        passwordHash,
      });
      await tx.orm.public.UserPreferences.create({
        userId: user.id,
        currency: "pln",
        timezone: "Europe/Warsaw",
      });
      await tx.orm.public.Notification.create({
        userId: user.id,
        message:
          "Welcome to SubRiver! Add your first subscription to start tracking your spending.",
        link: "/subscriptions",
      });
      return user;
    });

    generateJWT(user.id, res);
    await generateRT(user.id, res);
    res.status(201).json({
      status: "success",
      data: {
        user: {
          id: user.id,
          name: name,
          email: email,
        },
      },
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      error: "Failed to create account.",
    });
  }
};

export const login = async (req: Request, res: Response) => {
  const { email, password } = req.body;
  const user = await db.orm.public.User.where({ email: email }).first();

  const leftAttempts = req.rateLimit?.remaining;
  let loginErrorMessage = "Invalid email or password.";
  if (leftAttempts !== undefined && leftAttempts <= 3) {
    loginErrorMessage += ` ${leftAttempts === 0 ? "No" : leftAttempts} ${leftAttempts === 1 ? "attempt" : "attempts"} left.`;
  }

  if (!user) {
    return res.status(401).json({ error: loginErrorMessage });
  }

  const isPasswordValid = await bcrypt.compare(password, user.passwordHash);

  if (!isPasswordValid) {
    return res.status(401).json({ error: loginErrorMessage });
  }

  generateJWT(user.id, res);
  await generateRT(user.id, res);

  res.status(200).json({
    status: "success",
    data: {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    },
  });
};

export const logout = async (req: Request, res: Response) => {
  const tokenRecord = await findRefreshToken(req.cookies.refreshToken);

  if (tokenRecord && tokenRecord.revokedAt === null) {
    await db.orm.public.RefreshToken.where({ id: tokenRecord.id }).update({
      revokedAt: new Date().toISOString(),
    });
  }

  clearCookies(res);

  res.status(200).json({
    status: "success",
    data: null,
    message: "Logged out successfully",
  });
};

export const refresh = async (req: Request, res: Response) => {
  const refreshToken = req.cookies.refreshToken;
  if (!refreshToken) {
    return res.status(400).json({ error: "Session expired." });
  }

  const tokenRecord = await findRefreshToken(refreshToken);

  if (!tokenRecord) {
    clearCookies(res);
    return res.status(400).json({ error: "Session expired." });
  }

  const isRevoked = tokenRecord.revokedAt !== null;
  const isExpired = new Date(tokenRecord.expiresAt) <= new Date();

  if (isRevoked || isExpired) {
    clearCookies(res);
    return res.status(400).json({ error: "Session expired." });
  }

  const userId = tokenRecord.userId;
  const user = await db.orm.public.User.where({ id: userId }).first();

  if (!user) {
    clearCookies(res);
    return res.status(400).json({ error: "User not found." });
  }

  generateJWT(userId, res);
  await generateRT(userId, res);
  res.status(200).json({
    status: "success",
    data: {
      user: {
        id: userId,
      },
    },
  });
};

export const me = async (req: Request, res: Response) => {
  const user = req.user;

  res.status(200).json({
    status: "success",
    data: {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    },
  });
};
