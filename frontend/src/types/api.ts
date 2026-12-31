
export interface User {
  id: string;
  name: string;
  email: string;
}

export interface AuthResponse {
  user: User;
}

export type SortBy = "price" | "name" | "nextPayment";
export type SortOrder = "asc" | "desc";

export type BillingCycle = "weekly" | "monthly" | "yearly" | "custom";
export type Currency = "pln" | "usd";

export type CustomBillingIntervalUnit =
  | "day"
  | "week"
  | "month"
  | "year";

export type SubscriptionCategory =
  | "Entertainment"
  | "Software"
  | "Gaming"
  | "Productivity"
  | "Education"
  | "Health & Fitness"
  | "Lifestyle"
  | "Finance"
  | "Other";

export interface Subscription {
  id: string;
  price: number;
  showImage: boolean;
  title: string;
  billingCycle: BillingCycle;
  customBillingInterval: number | null;
  customBillingIntervalUnit: CustomBillingIntervalUnit | null;
  category: SubscriptionCategory;
  currency: Currency;
  isFreeTrial: boolean;
  nextBillingDate: string;
  isActive: boolean;
}

export interface CreateSubscription {
  price: number;
  title: string;
  showImage: boolean;
  billingCycle: BillingCycle;
  customBillingInterval?: number | null;
  customBillingIntervalUnit?: CustomBillingIntervalUnit | null;
  category: SubscriptionCategory;
  currency: Currency;
  isFreeTrial?: boolean;
  nextBillingDate: string;
}

export interface UpdateSubscription {
  price?: number;
  title?: string;
  showImage?: boolean;
  billingCycle?: BillingCycle;
  customBillingInterval?: number | null;
  customBillingIntervalUnit?: CustomBillingIntervalUnit | null;
  category?: SubscriptionCategory;
  currency?: Currency;
  isFreeTrial?: boolean;
  nextBillingDate?: string;
  isActive?: boolean;
}

export interface UserPreferences {
  currency: Currency;
  language: string;
  monthlyBudget: number | null;
  emailNotifications: boolean;
  theme: string;
  timezone: string;
}

export interface SubscriptionsStats {
  activeSubscriptionsCount: number;
  thisMonthSpending: string;
  monthlySpending: string;
  yearlySpending: string;
}

export interface SubscriptionsCategoriesStats {
  subscriptionCategoriesStats: Record<
    string,
    {
      monthlySpending: number;
      yearlySpending: number;
    }
  >;
}

export interface Notification {
  id: string;
  message: string;
  link: string | null;
  isRead: boolean;
  createdAt: string;
}
