import { db } from "../prisma/db";
import type { Models } from "../prisma/contract.d";

const getNextBillingDate = (
  billingDate: string,
  billingCycle: string,
  customBillingInterval?: number | null,
  customBillingIntervalUnit?: string | null,
) => {
  const nextBilling = new Date(billingDate);

  switch (billingCycle) {
    case "weekly":
      nextBilling.setDate(nextBilling.getDate() + 7);
      break;

    case "monthly":
      nextBilling.setMonth(nextBilling.getMonth() + 1);
      break;

    case "yearly":
      nextBilling.setFullYear(nextBilling.getFullYear() + 1);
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
          nextBilling.setMonth(nextBilling.getMonth() + customBillingInterval);
          break;

        case "year":
          nextBilling.setFullYear(
            nextBilling.getFullYear() + customBillingInterval,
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
>;

// Saves every payment that is already due to the billing history and moves
// nextBillingDate forward until it is in the future. Returns the new date.
export const billSubscription = async (subscription: BillableSubscription) => {
  const now = new Date();
  let billingDate = subscription.nextBillingDate;

  if (new Date(billingDate) > now) return billingDate;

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
        subscription.billingCycle,
        subscription.customBillingInterval,
        subscription.customBillingIntervalUnit,
      );
    }

    await tx.orm.public.Subscription.where({ id: subscription.id }).update({
      nextBillingDate: billingDate,
    });
  });

  return billingDate;
};

export const updateBillings = async () => {
  const today = new Date().toISOString();

  const outDateBillings = await db.orm.public.Subscription.where((s) =>
    s.nextBillingDate.lte(today),
  ).all();

  // One transaction per subscription: an invalid row is rolled back and
  // skipped instead of stopping the billing of every row after it.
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
