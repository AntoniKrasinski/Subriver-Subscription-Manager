import type { Request, Response } from "express";
import { db } from "../prisma/db.ts";
import { currencyExchange } from "../utils/currencyExchange.ts";
import { addMonths } from "../utils/updateNextBlillingDate.ts";

export const getSubscriptionsStats = async (req: Request, res: Response) => {
  const currentDate = new Date();
  const currentMonth = currentDate.getMonth();
  const currentYear = currentDate.getFullYear();
  const now = new Date();
  const startOfMonth = new Date(
    now.getFullYear(),
    now.getMonth(),
    1,
  ).toISOString();
  const startOfNextMonth = new Date(
    now.getFullYear(),
    now.getMonth() + 1,
    1,
  ).toISOString();
  const { user } = req;

  const userSubscriptions = await db.orm.public.Subscription.where({
    userId: user.id,
  }).all();

  let activeSubscriptions = userSubscriptions.filter(
    (e) => e.isActive && !e.isFreeTrial,
  );

  const subscriptionsWithUserCurrency = await currencyExchange(
    activeSubscriptions,
    user.id,
  );

  //
  let thisMonthSpending = subscriptionsWithUserCurrency.reduce(
    (total, subscription) => {
      let billingDate = new Date(subscription.nextBillingDate);
      const billingDay = subscription.billingDay ?? billingDate.getUTCDate();

      if (subscription.billingCycle === "custom") {
        const interval = subscription.customBillingInterval!;
        const unit = subscription.customBillingIntervalUnit!;

        if (!interval || interval < 1 || !unit) return total;

        const customBillingCounting = () => {
          switch (unit) {
            case "day":
              billingDate.setDate(billingDate.getDate() + interval);
              break;
            case "week":
              billingDate.setDate(billingDate.getDate() + interval * 7);
              break;
            case "month":
              billingDate = addMonths(billingDate, interval, billingDay);
              break;
            case "year":
              billingDate = addMonths(billingDate, interval * 12, billingDay);
              break;
          }
        };

        while (
          billingDate.getFullYear() < currentYear ||
          (billingDate.getFullYear() === currentYear &&
            billingDate.getMonth() < currentMonth)
        ) {
          customBillingCounting();
        }

        while (
          billingDate.getFullYear() === currentYear &&
          billingDate.getMonth() === currentMonth
        ) {
          total += subscription.price;
          customBillingCounting();
        }
      }

      if (subscription.billingCycle === "weekly") {
        while (
          billingDate.getFullYear() < currentYear ||
          (billingDate.getFullYear() === currentYear &&
            billingDate.getMonth() < currentMonth)
        ) {
          billingDate.setDate(billingDate.getDate() + 7);
        }

        while (
          billingDate.getFullYear() === currentYear &&
          billingDate.getMonth() === currentMonth
        ) {
          total += subscription.price;
          billingDate.setDate(billingDate.getDate() + 7);
        }
      }

      if (
        subscription.billingCycle === "monthly" ||
        subscription.billingCycle === "yearly"
      ) {
        if (
          billingDate.getMonth() === currentMonth &&
          billingDate.getFullYear() === currentYear
        ) {
          total += subscription.price;
        }
      }

      return total;
    },
    0,
  );

  // Payments already made this month (from billing history)
  const paidInThisMounth = await db.orm.public.SubscriptionsHistory.where({
    userId: user.id,
  })
    .where((h) => h.billingDate.gte(startOfMonth))
    .where((h) => h.billingDate.lt(startOfNextMonth))
    .all();

  const paidInThisMounthWithUserCurrency = await currencyExchange(
    paidInThisMounth,
    user.id,
  );
  thisMonthSpending = paidInThisMounthWithUserCurrency.reduce(
    (total, paid) => total + paid.price,
    thisMonthSpending,
  );
  //

  const yearlySpending = subscriptionsWithUserCurrency.reduce(
    (total, subscription) => {
      switch (subscription.billingCycle) {
        case "weekly":
          return total + subscription.price * 52;

        case "monthly":
          return total + subscription.price * 12;

        case "yearly":
          return total + subscription.price;

        case "custom": {
          const interval = subscription.customBillingInterval!;
          const unit = subscription.customBillingIntervalUnit!;

          if (!interval || interval < 1 || !unit) return total;

          let paymentsPerYear = 0;

          switch (unit) {
            case "day":
              paymentsPerYear = 365 / interval;
              break;

            case "week":
              paymentsPerYear = 52 / interval;
              break;

            case "month":
              paymentsPerYear = 12 / interval;
              break;

            case "year":
              paymentsPerYear = 1 / interval;
              break;
          }

          return total + subscription.price * paymentsPerYear;
        }

        default:
          return total;
      }
    },
    0,
  );

  const activeSubscriptionsCount = activeSubscriptions.length;

  res.status(200).json({
    status: "success",
    data: {
      activeSubscriptionsCount,
      thisMonthSpending: thisMonthSpending.toFixed(2),
      monthlySpending: (yearlySpending / 12).toFixed(2),
      yearlySpending: yearlySpending.toFixed(2),
    },
  });
};

export const getCategoriesStats = async (req: Request, res: Response) => {
  const { user } = req;
  const userSubscriptions = await db.orm.public.Subscription.where({
    userId: user.id,
  }).all();

  const activeSubscriptions = userSubscriptions.filter(
    (e) => e.isActive && !e.isFreeTrial,
  );

  const subscriptionsWithUserCurrency = await currencyExchange(
    activeSubscriptions,
    user.id,
  );

  const subscriptionCategoriesStats = subscriptionsWithUserCurrency.reduce(
    (acc, subscription) => {
      const {
        category,
        price,
        billingCycle,
        customBillingInterval,
        customBillingIntervalUnit,
      } = subscription;

      if (!acc[category]) {
        acc[category] = {
          monthlySpending: 0,
          yearlySpending: 0,
        };
      }

      let monthlyPrice = 0;
      let yearlyPrice = 0;

      switch (billingCycle) {
        case "monthly":
          monthlyPrice = price;
          yearlyPrice = price * 12;
          break;

        case "yearly":
          monthlyPrice = price / 12;
          yearlyPrice = price;
          break;

        case "weekly":
          monthlyPrice = price * (52 / 12);
          yearlyPrice = price * 52;
          break;

        case "custom": {
          const interval = customBillingInterval!;
          const unit = customBillingIntervalUnit!;

          if (!interval || interval < 1 || !unit) return acc;

          let paymentsPerYear = 0;

          switch (unit) {
            case "day":
              paymentsPerYear = 365 / interval;
              break;

            case "week":
              paymentsPerYear = 52 / interval;
              break;

            case "month":
              paymentsPerYear = 12 / interval;
              break;

            case "year":
              paymentsPerYear = 1 / interval;
              break;
          }

          yearlyPrice = price * paymentsPerYear;
          monthlyPrice = yearlyPrice / 12;
          break;
        }
      }

      acc[category].monthlySpending += monthlyPrice;
      acc[category].yearlySpending += yearlyPrice;

      return acc;
    },
    {} as Record<
      string,
      {
        monthlySpending: number;
        yearlySpending: number;
      }
    >,
  );

  Object.values(subscriptionCategoriesStats).forEach((category) => {
    category.monthlySpending = Math.round(category.monthlySpending * 100) / 100;

    category.yearlySpending = Math.round(category.yearlySpending * 100) / 100;
  });

  res.status(200).json({
    status: "success",
    data: { subscriptionCategoriesStats },
  });
};
