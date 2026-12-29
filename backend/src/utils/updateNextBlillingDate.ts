import { db } from "../prisma/db";
import type { Models } from "../prisma/contract.d";

// Moves the date by whole months and sets it to `billingDay`, or to the last
// day of the month when the month is shorter (31 Jan -> 28 Feb -> 31 Mar).
export const addMonths = (date: Date, months: number, billingDay: number) => {
  const result = new Date(date);
  // Go to the 1st first, so setUTCMonth can't overflow into the next month.
  result.setUTCDate(1);
  result.setUTCMonth(result.getUTCMonth() + months);

  const lastDayOfMonth = new Date(
    Date.UTC(result.getUTCFullYear(), result.getUTCMonth() + 1, 0),
  ).getUTCDate();
  result.setUTCDate(Math.min(billingDay, lastDayOfMonth));

  return result;
};

const getNextBillingDate = (
  billingDate: string,
  billingDay: number,
  billingCycle: string,
  customBillingInterval?: number | null,
  customBillingIntervalUnit?: string | null,
) => {
  let nextBilling = new Date(billingDate);

  switch (billingCycle) {
    case "weekly":
      nextBilling.setDate(nextBilling.getDate() + 7);
      break;

    case "monthly":
      nextBilling = addMonths(nextBilling, 1, billingDay);
      break;

    case "yearly":
      nextBilling = addMonths(nextBilling, 12, billingDay);
      break;

    case "custom":
      if (
        !customBillingInterval ||
        customBillingInterval < 1 ||
        !customBillingIntervalUnit
      ) {
        throw new Error("Missing custom billing interval.");
      }

      switch (customBillingIntervalUnit) {
        case "day":
          nextBilling.setDate(nextBilling.getDate() + customBillingInterval);
          break;

        case "week":
          nextBilling.setDate(
            nextBilling.getDate() + customBillingInterval * 7,
          );
          break;

        case "month":
          nextBilling = addMonths(
            nextBilling,
            customBillingInterval,
            billingDay,
          );
          break;

        case "year":
          nextBilling = addMonths(
            nextBilling,
            customBillingInterval * 12,
            billingDay,
          );
          break;
      }
      break;
  }

  return nextBilling.toISOString();
};

type BillableSubscription = Pick<
  Models.public_Subscription,
  | "id"
  | "userId"
  | "price"
  | "currency"
  | "billingCycle"
  | "customBillingInterval"
  | "customBillingIntervalUnit"
  | "nextBillingDate"
  | "billingDay"
>;

// Saves every payment that is already due to the billing history and moves
// nextBillingDate forward until it is in the future. Returns the new date.
export const billSubscription = async (subscription: BillableSubscription) => {
  const now = new Date();
  let billingDate = subscription.nextBillingDate;

  if (new Date(billingDate) > now) return billingDate;

  const billingDay =
    subscription.billingDay ?? new Date(billingDate).getUTCDate();

  await db.transaction(async (tx) => {
    while (new Date(billingDate) <= now) {
      await tx.orm.public.SubscriptionsHistory.create({
        billingDate,
        currency: subscription.currency,
        price: subscription.price,
        subscriptionId: subscription.id,
        userId: subscription.userId,
      });

      billingDate = getNextBillingDate(
        billingDate,
        billingDay,
        subscription.billingCycle,
        subscription.customBillingInterval,
        subscription.customBillingIntervalUnit,
      );
    }

    await tx.orm.public.Subscription.where({ id: subscription.id }).update({
      nextBillingDate: billingDate,
      billingDay,
      isFreeTrial: false,
    });
  });

  return billingDate;
};

export const updateBillings = async () => {
  const today = new Date().toISOString();

  const outDateBillings = await db.orm.public.Subscription.where((s) =>
    s.nextBillingDate.lte(today),
  ).all();

  for (const subscription of outDateBillings) {
    try {
      await billSubscription(subscription);
    } catch (error) {
      console.log(
        `Error while updating next billing date of subscription ${subscription.id}.`,
      );
    }
  }
};
