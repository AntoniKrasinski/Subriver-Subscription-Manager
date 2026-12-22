import { z } from "zod";

const categories = [
  "Entertainment",
  "Software",
  "Gaming",
  "Productivity",
  "Education",
  "Health & Fitness",
  "Lifestyle",
  "Finance",
  "Other",
] as const;

export const subscriptionSchema = z
  .object({
    title: z.string().trim().min(1).max(100),
    price: z.number().min(0),
    showImage: z.boolean(),
    category: z.enum(categories),
    currency: z.enum(["pln", "usd"]),
    billingCycle: z.enum(["weekly", "monthly", "yearly", "custom"]),
    customBillingInterval: z.number().int().min(1).max(100).nullish(),
    customBillingIntervalUnit: z
      .enum(["day", "week", "month", "year"])
      .nullish(),
    isFreeTrial: z.boolean().optional(),
    isActive: z.boolean().optional(),
    nextBillingDate: z.iso.date(),
  })
  .refine(
    (s) =>
      s.billingCycle !== "custom" ||
      (s.customBillingInterval && s.customBillingIntervalUnit),
    {
      message: "Custom billing cycle requires an interval and a unit.",
      path: ["customBillingInterval"],
    },
  );

export const subscriptionIdSchema = z.object({
  id: z.uuid(),
});

export const sortQuerySchema = z.object({
  sortBy: z.enum(["price", "name", "nextPayment"]).optional(),
  sortOrder: z.enum(["asc", "desc"]).optional(),
});

export const logoParamsSchema = z.object({
  name: z
    .string()
    .min(1)
    .max(100)
    .refine((name) => name !== "." && name !== "..", "Invalid logo name."),
});
