import { db } from "../prisma/db.ts";
import bcrypt from "bcryptjs";
import { generateJWT } from "../utils/generateJWT.ts";
import { generateRT } from "../utils/generateRT.ts";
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
  if (!user) {
    return res
      .status(401)
      .json({ error: "User with this email does not exists." });
  }
  const isPasswordValid = await bcrypt.compare(password, user.passwordHash);

  if (!isPasswordValid) {
    return res.status(401).json({ error: "Invalid email or password." });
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
  const { id: userId } = req.user;
  const refreshToken = req.cookies.refreshToken;

  const tokens = await db.orm.public.RefreshToken.where({
    userId,
    revokedAt: null,
  }).all();

  for (const token of tokens) {
    const isTokenValid = await bcrypt.compare(refreshToken, token.tokenHash);
    if (isTokenValid) {
      await db.orm.public.RefreshToken.where({ id: token.id }).update({
        revokedAt: new Date().toISOString(),
      });
      break;
    }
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
  if (!refreshToken || refreshToken.revokedAt !== null) {
    return res.status(400).json({ error: "Session expired." });
  }
  const tokens = await db.orm.public.RefreshToken.where({
    revokedAt: null,
  }).all();

  let tokenRecord = null;

  for (const token of tokens) {
    const isTokenValid = await bcrypt.compare(refreshToken, token.tokenHash);
    if (isTokenValid) {
      tokenRecord = token;
      break;
    }
  }

  if (!refreshToken || !tokenRecord) {
    clearCookies(res);
    return res.status(400).json({ error: "Session expired." });
  }

  const isRevoked = tokenRecord.revokedAt !== null;
  const isExpired = new Date(tokenRecord.expiresAt) <= new Date();
  const validToken = tokenRecord?.tokenHash;

  if (!validToken || isRevoked || isExpired) {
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
