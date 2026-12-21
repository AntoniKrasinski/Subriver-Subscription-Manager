import bcrypt from "bcryptjs";
import { randomBytes } from "node:crypto";
import { db } from "../prisma/db.ts";
import type { Response } from "express";
import type { Char } from "@prisma/orm-postgres/target/codec-types";

// The refresh token cookie has the form "<row id>.<secret>".
// The id lets us load the single matching row by primary key,
// so only one bcrypt comparison is needed per request.

export const generateRT = async (userId: Char<36>, res: Response) => {
  const secret = randomBytes(32).toString("base64url");
  const salt = await bcrypt.genSalt(10);
  const tokenHash = await bcrypt.hash(secret, salt);
  const expiresAt = new Date(
    Date.now() + 30 * 24 * 60 * 60 * 1000,
  ).toISOString();

  await db.orm.public.RefreshToken.where({ userId: userId }).updateAll({
    revokedAt: new Date(Date.now()).toISOString(),
  });

  const record = await db.orm.public.RefreshToken.create({
    userId: userId,
    tokenHash,
    expiresAt,
  });

  res.cookie("refreshToken", `${record.id}.${secret}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 30 * 24 * 60 * 60 * 1000,
  });
};

// Returns the token row the cookie belongs to, or null if the cookie is
// missing, malformed, unknown, or its secret does not match.
export const findRefreshToken = async (cookie: unknown) => {
  if (typeof cookie !== "string") return null;

  const [id, secret] = cookie.split(".");
  if (!id || !secret || id.length !== 36) return null;

  const record = await db.orm.public.RefreshToken.where({
    id: id as Char<36>,
  }).first();
  if (!record) return null;

  const isSecretValid = await bcrypt.compare(secret, record.tokenHash);
  return isSecretValid ? record : null;
};
