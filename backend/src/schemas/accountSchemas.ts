import { z } from "zod";

export const changeNameSchema = z.object({
  newUserName: z
    .string()
    .trim()
    .min(1, "Name is required")
    .max(50, "Name can be at most 50 characters long"),
});
