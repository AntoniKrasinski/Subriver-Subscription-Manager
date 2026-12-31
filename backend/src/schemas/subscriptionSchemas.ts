import { z } from "zod";
import { yearsFromToday } from "../utils/yearsFromToday.ts";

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
    title: z
      .string()
      .trim()
      .min(1, "Subscription name is required")
      .max(50, "Subscription name can be at most 50 characters long"),
    price: z
      .number("Enter a valid price")
      .min(0, "Price can't be negative")
      .max(100_000, "Price can be at most 100000"),
    showImage: z.boolean(),
    category: z.enum(categories),
    currency: z.enum(["pln", "usd"]),
    billingCycle: z.enum(["weekly", "monthly", "yearly", "custom"]),
    customBillingInterval: z
      .number()
      .int("Billing interval must be a whole number")
      .min(1, "Billing interval must be at least 1")
      .max(100, "Billing interval can be at most 100")
      .nullish(),
    customBillingIntervalUnit: z
      .enum(["day", "week", "month", "year"])
      .nullish(),
    isFreeTrial: z.boolean().optional(),
    isActive: z.boolean().optional(),
    // Every past payment is saved to the history, so the date can't be too old.
    nextBillingDate: z.iso
      .date("Enter a valid date")
      .refine(
        (date) => date >= yearsFromToday(-2),
        "Date can be at most 2 years in the past",
      )
      .refine(
        (date) => date <= yearsFromToday(10),
        "Date can be at most 10 years in the future",
      ),
  })
  .refine(
    (s) =>
      s.billingCycle !== "custom" ||
      (s.customBillingInterval && s.customBillingIntervalUnit),
    {
      message: "Custom billing cycle requires an interval and a unit.",
      path: ["customBillingInterval"],
    },
  )
  // Otherwise the next payment would be later than the latest allowed date.
  .refine(
    (s) =>
      s.billingCycle !== "custom" ||
      s.customBillingIntervalUnit !== "year" ||
      s.customBillingInterval! <= 10,
    {
      message: "Billing interval can be at most 10 years",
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
