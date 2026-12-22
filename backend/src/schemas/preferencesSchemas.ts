import { z } from "zod";

export const preferencesSchema = z.object({
  currency: z.enum(["pln", "usd"]).optional(),
  language: z.enum(["pl", "en"]).optional(),
  monthlyBudget: z.number().min(0).nullable().optional(),
  emailNotifications: z.boolean().optional(),
});
