import { z } from "zod";

// Same rules as in backend/src/schemas/authSchemas.ts
export const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Name is required")
    .max(50, "Name can be at most 50 characters long"),
  email: z
    .email("Enter a valid email address")
    .max(254, "Email can be at most 254 characters long"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters long")
    .max(72, "Password can be at most 72 characters long"),
});

export const loginSchema = z.object({
  email: z.string().min(1, "Email is required"),
  password: z.string().min(1, "Password is required"),
});
