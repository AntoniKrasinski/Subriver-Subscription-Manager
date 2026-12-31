import { db } from "../prisma/db.ts";
import { type Request, type Response } from "express";
import { Char } from "@prisma/orm-postgres/target/codec-types";
import axios from "axios";
import { currencyExchange } from "../utils/currencyExchange.ts";
import { billSubscription } from "../utils/updateNextBlillingDate.ts";

interface SubscriptionParams {
  id: Char<36>;
}
interface LogoParmas {
  name: string;
}

export const addSubscription = async (req: Request, res: Response) => {
  const {
    price,
    showImage,
    title,
    billingCycle,
    category,
    currency,
    isFreeTrial,
    customBillingInterval,
    customBillingIntervalUnit,
    nextBillingDate,
  } = req.body;
  const { user } = req;
  let billedNextBillingDate: string;

  try {
    const subscription = await db.orm.public.Subscription.create({
      userId: user.id,
      showImage,
      price,
      title,
      billingCycle,
      customBillingInterval,
      customBillingIntervalUnit,
      category,
      currency,
      isFreeTrial,
      nextBillingDate,
    });
    billedNextBillingDate = await billSubscription(subscription);
  } catch (error) {
    console.log(error);
    return res.status(400).json({
      error: "Error while adding subscription",
    });
  }
  res.status(201).json({
    status: "success",
    data: {
      subscription: {
        userId: user.id,
        showImage,
        price,
        title,
        billingCycle,
        customBillingInterval,
        customBillingIntervalUnit,
        category,
        currency,
        isFreeTrial,
        nextBillingDate: billedNextBillingDate,
      },
    },
  });
};

type SortBy = "price" | "name" | "nextPayment";
type SortOrder = "asc" | "desc";

export const getSortedSubscriptions = async (req: Request, res: Response) => {
  const { id: userId } = req.user;

  const sortBy = req.query.sortBy as SortBy;
  const sortOrder = req.query.sortOrder as SortOrder;

  const userSubscriptions = await db.orm.public.Subscription.where({
    userId,
  }).all();

  let subscriptions = userSubscriptions;

  switch (sortBy) {
    case "price": {
      const convertedSubscriptions = await currencyExchange(
        userSubscriptions,
        userId,
      );

      const convertedPrices = new Map(
        convertedSubscriptions.map((subscription) => [
          subscription.id,
          subscription.price,
        ]),
      );

      subscriptions = [...userSubscriptions].sort((a, b) => {
        const priceA = convertedPrices.get(a.id) ?? a.price;
        const priceB = convertedPrices.get(b.id) ?? b.price;

        return sortOrder === "desc" ? priceB - priceA : priceA - priceB;
      });

      break;
    }

    case "name": {
      subscriptions = [...subscriptions].sort((a, b) =>
        sortOrder === "desc"
          ? b.title.localeCompare(a.title)
          : a.title.localeCompare(b.title),
      );
      break;
    }

    case "nextPayment": {
      subscriptions = [...subscriptions].sort((a, b) => {
        const comparison =
          new Date(a.nextBillingDate).getTime() -
          new Date(b.nextBillingDate).getTime();

        return sortOrder === "desc" ? -comparison : comparison;
      });
      break;
    }
  }

  res.status(200).json({
    status: "success",
    data: {
      subscriptions,
    },
  });
};

export const getAllSubscriptions = async (req: Request, res: Response) => {
  const { id: userId } = req.user;
  const userSubscriptions = await db.orm.public.Subscription.where({
    userId,
  }).all();

  res.status(200).json({ status: "success", data: { userSubscriptions } });
};

export const getSubscription = async (
  req: Request<SubscriptionParams>,
  res: Response,
) => {
  const userId = req.user.id;
  const subscriptionId = req.params.id;

  const subscription = await db.orm.public.Subscription.where({
    id: subscriptionId,
  }).first();

  if (!subscription) {
    return res.status(404).json({ error: "Subscription not found." });
  }

  if (subscription.userId !== userId) {
    return res
      .status(403)
      .json({ error: "Not allowed to view this subscription" });
  }

  res.status(200).json({ status: "success", data: { subscription } });
};

export const deleteSubscription = async (
  req: Request<SubscriptionParams>,
  res: Response,
) => {
  const subscription = await db.orm.public.Subscription.where({
    id: req.params.id,
  }).first();

  if (!subscription) {
    return res.status(404).json({ error: "Subscription not found." });
  }

  if (subscription.userId !== req.user.id) {
    return res
      .status(403)
      .json({ error: "Not allowed to update this subscription" });
  }
  await db.transaction(async (tx) => {
    await tx.orm.public.SubscriptionsHistory.where({
      subscriptionId: req.params.id,
    }).deleteAll();
    await tx.orm.public.Subscription.where({
      id: req.params.id,
    }).delete();
  });

  res
    .status(200)
    .json({ status: "success", message: "Subscription successfully removed" });
};

export const editSubscription = async (
  req: Request<SubscriptionParams>,
  res: Response,
) => {
  const subscription = await db.orm.public.Subscription.where({
    id: req.params.id,
  }).first();

  if (!subscription) {
    return res.status(404).json({ error: "Subscription not found." });
  }

  if (subscription.userId !== req.user.id) {
    return res
      .status(403)
      .json({ error: "Not allowed to update this subscription" });
  }

  const {
    showImage,
    price,
    title,
    billingCycle,
    customBillingInterval,
    customBillingIntervalUnit,
    category,
    currency,
    isActive,
    isFreeTrial,
    nextBillingDate,
  } = req.body;

  // The form always sends the date, so the original billing day is only
  // reset when the date or the billing cycle really changed.
  const isScheduleUnchanged =
    subscription.nextBillingDate.slice(0, 10) === nextBillingDate &&
    subscription.billingCycle === billingCycle &&
    (billingCycle !== "custom" ||
      subscription.customBillingIntervalUnit === customBillingIntervalUnit);

  await db.transaction(async (tx) => {
    // billSubscription saves every payment since nextBillingDate again, so the
    // ones already in the history are removed first to avoid duplicates.
    await tx.orm.public.SubscriptionsHistory.where({
      subscriptionId: req.params.id,
    })
      .where((h) => h.billingDate.gte(new Date(nextBillingDate).toISOString()))
      .deleteAll();

    await tx.orm.public.Subscription.where({
      id: req.params.id,
    }).update({
      title,
      showImage,
      price,
      billingCycle,
      customBillingInterval,
      customBillingIntervalUnit,
      category,
      currency,
      isActive,
      isFreeTrial,
      nextBillingDate,
      billingDay: isScheduleUnchanged ? subscription.billingDay : null,
    });
  });

  const updatedSubscription = await db.orm.public.Subscription.where({
    id: req.params.id,
  }).first();
  await billSubscription(updatedSubscription!);

  res
    .status(200)
    .json({ status: "success", message: "Subscription successfully updated." });
};

export const getLogo = async (req: Request<LogoParmas>, res: Response) => {
  const imageUrl = `https://img.logo.dev/name/${encodeURIComponent(req.params.name)}?token=${process.env.LOGO_DEV_TOKEN}&size=96&format=webp&theme=dark&retina=true`;
  try {
    const response = await axios.get(imageUrl, { responseType: "arraybuffer" });
    res.set("Content-Type", "image/webp");
    res.status(200).send(response.data);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch logo." });
  }
};
