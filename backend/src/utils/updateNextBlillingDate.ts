import { db } from "../prisma/db";
import { Char } from "@prisma/orm-postgres/target/codec-types";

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

export const updateBillings = async () => {
  const today = new Date().toISOString();

  const outDateBillings = await db.orm.public.Subscription.where((s) =>
    s.nextBillingDate.lte(today),
  ).all();

  // One transaction per subscription: an invalid row is rolled back and
  // skipped instead of stopping the billing of every row after it.
  for (const subscription of outDateBillings) {
    try {
      await db.transaction(async (tx) => {
        await tx.orm.public.SubscriptionsHistory.create({
          billingDate: subscription.nextBillingDate,
          currency: subscription.currency,
          price: subscription.price,
          subscriptionId: subscription.id as Char<36>,
          userId: subscription.userId as Char<36>,
        });

        await tx.orm.public.Subscription.where({
          id: subscription.id as Char<36>,
        }).update({
          nextBillingDate: getNextBillingDate(
            subscription.nextBillingDate,
            subscription.billingCycle,
            subscription.customBillingInterval,
            subscription.customBillingIntervalUnit
          ),
        });
      });
    } catch (error) {
      console.log(
        `Error while updating next billing date of subscription ${subscription.id}.`,
      );
    }
  }
};
