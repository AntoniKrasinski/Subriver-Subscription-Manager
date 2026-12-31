import { z } from "zod";

export const preferencesSchema = z.object({
  currency: z.enum(["pln", "usd"]).optional(),
  language: z.enum(["pl", "en"]).optional(),
  emailNotifications: z.boolean().optional(),
});
