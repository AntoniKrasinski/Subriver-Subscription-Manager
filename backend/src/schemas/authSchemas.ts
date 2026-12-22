import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().trim().min(1).max(50),
  email: z.email().max(254),
  // bcrypt ignores everything after 72 bytes
  password: z.string().min(8).max(72),
});

export const loginSchema = z.object({
  email: z.string().min(1),
  password: z.string().min(1),
});
