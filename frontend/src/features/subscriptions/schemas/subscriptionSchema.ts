import { z } from "zod";
import { subscriptionCategories } from "../../../lib/subscriptionCategories";
import type { SubscriptionCategory } from "../../../types/api";
import { yearsFromToday } from "../../../utils/yearsFromToday";

// Same rules as in backend/src/schemas/subscriptionSchemas.ts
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
    category: z.enum(
      Object.keys(subscriptionCategories) as SubscriptionCategory[],
      "Select a category",
    ),
    currency: z.enum(["pln", "usd"]),
    billingCycle: z.enum(["weekly", "monthly", "yearly", "custom"]),
    customBillingInterval: z
      .number("Enter a billing interval")
      .int("Billing interval must be a whole number")
      .min(1, "Billing interval must be at least 1")
      .max(100, "Billing interval can be at most 100")
      .optional(),
    customBillingIntervalUnit: z
      .enum(["day", "week", "month", "year"])
      .optional(),
    isFreeTrial: z.boolean(),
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

export type SubscriptionFormValues = z.infer<typeof subscriptionSchema>;
