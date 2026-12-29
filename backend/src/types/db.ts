export type BillingCycle = "weekly" | "monthly" | "yearly" | "custom";

export type CustomBillingIntervalUnit = "day" | "week" | "month" | "year";

export type Currency = "pln" | "usd";

export interface Subscription {
  id: string;
  userId: string;
  price: number;
  title: string;
  showImage: boolean;
  category: string;
  billingCycle: BillingCycle;
  customBillingInterval: number | null;
  customBillingIntervalUnit: CustomBillingIntervalUnit | null;
  isFreeTrial: boolean;
  nextBillingDate: string;
  billingDay: number | null;
  currency: Currency;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}
