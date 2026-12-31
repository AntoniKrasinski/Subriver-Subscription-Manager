import axios from "axios";
import { db } from "../prisma/db";
import type { Char } from "@prisma/orm-postgres/target/codec-types";

interface NbpExchangeRateResponse {
  table: "A" | "B" | "C";
  currency: string;
  code: string;
  rates: NbpExchangeRate[];
}

interface NbpExchangeRate {
  no: string;
  effectiveDate: string;
  mid: number;
}

// Returns how many PLN one unit of the currency costs.
const getExchangeRate = async (currency: string) => {
  if (currency === "pln") return 1;

  // Sorted by createdAt, because on weekends NBP returns Friday's rate again
  // and several rows can share the same effectiveDate.
  const cachedCurrency = await db.orm.public.CurrencyExchanges.where({
    currency,
  })
    .orderBy((p) => p.createdAt.desc())
    .first();

  // This ensures each currency is updated at most once per day.
  if (
    cachedCurrency &&
    new Date(cachedCurrency.createdAt).toDateString() ===
      new Date().toDateString()
  ) {
    return cachedCurrency.rate;
  }

  try {
    const response = await axios.get<NbpExchangeRateResponse>(
      `https://api.nbp.pl/api/exchangerates/rates/a/${currency}/`,
    );

    const { mid: rate, effectiveDate } = response.data.rates[0];

    await db.orm.public.CurrencyExchanges.create({
      currency,
      effectiveDate,
      rate,
    });

    return rate;
  } catch (error) {
    if (cachedCurrency) return cachedCurrency.rate;
    throw error;
  }
};

export const currencyExchange = async <
  T extends { currency: string; price: number },
>(
  subscriptions: T[],
  userId: Char<36>,
): Promise<T[]> => {
  if (subscriptions.length === 0) {
    return [];
  }

  const preferences = await db.orm.public.UserPreferences.where({
    userId,
  }).first();

  const targetCurrency = preferences?.currency ?? "pln";

  if (subscriptions.every((s) => s.currency === targetCurrency)) {
    return subscriptions;
  }

  const currencies = new Set([
    targetCurrency,
    ...subscriptions.map((s) => s.currency),
  ]);
  const rates = new Map<string, number>();
  for (const currency of currencies) {
    rates.set(currency, await getExchangeRate(currency));
  }

  return subscriptions.map((subscription) => {
    if (subscription.currency === targetCurrency) return subscription;

    const priceInPln = subscription.price * rates.get(subscription.currency)!;

    return {
      ...subscription,
      price: priceInPln / rates.get(targetCurrency)!,
      currency: targetCurrency,
    };
  });
};
