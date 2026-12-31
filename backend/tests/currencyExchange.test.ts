import { jest, describe, test, expect, beforeEach, afterEach } from "@jest/globals";
import {
  db,
  calls,
  writes,
  resetDb,
  setFirstRow,
  USER_A,
} from "./helpers/fakeDb.ts";

const get = jest.fn<(url: string, config?: object) => Promise<unknown>>();

jest.unstable_mockModule("../src/prisma/db.ts", () => ({ db }));
jest.unstable_mockModule("axios", () => ({ default: { get } }));

const { currencyExchange } = await import("../src/utils/currencyExchange.ts");

const exchange = (...subscriptions: { currency: string; price: number }[]) =>
  currencyExchange(subscriptions, USER_A.id as any);

const saveRate = (rate: number, createdAt: string) =>
  setFirstRow("CurrencyExchanges", { currency: "usd", rate, createdAt });

beforeEach(() => {
  resetDb();
  jest.useFakeTimers({ now: new Date("2026-03-10T12:00:00Z") });
  setFirstRow("UserPreferences", { currency: "pln" });
  get.mockReset();
  get.mockResolvedValue({
    data: { rates: [{ mid: 4, effectiveDate: "2026-03-10" }] },
  });
});
afterEach(() => {
  jest.useRealTimers();
});

describe("currencyExchange", () => {
  test("converts usd to pln and leaves pln prices alone", async () => {
    expect(
      await exchange({ currency: "usd", price: 10 }, { currency: "pln", price: 5 }),
    ).toEqual([
      { currency: "pln", price: 40 },
      { currency: "pln", price: 5 },
    ]);
  });

  test("converts pln to usd", async () => {
    setFirstRow("UserPreferences", { currency: "usd" });

    expect(await exchange({ currency: "pln", price: 10 })).toEqual([
      { currency: "usd", price: 2.5 },
    ]);
  });

  test("uses pln when the user has no preferences", async () => {
    setFirstRow("UserPreferences", null);

    expect(await exchange({ currency: "usd", price: 10 })).toEqual([
      { currency: "pln", price: 40 },
    ]);
  });

  test("doesn't need a rate when nothing has to be converted", async () => {
    setFirstRow("UserPreferences", { currency: "usd" });

    await exchange({ currency: "usd", price: 10 });

    expect(get).not.toHaveBeenCalled();
  });
});

describe("exchange rate", () => {
  test("is downloaded and saved once for many subscriptions", async () => {
    await exchange(
      { currency: "usd", price: 1 },
      { currency: "usd", price: 2 },
      { currency: "usd", price: 3 },
    );

    expect(get).toHaveBeenCalledTimes(1);
    expect(writes()).toHaveLength(1);
    expect(writes()[0]).toMatchObject({
      model: "CurrencyExchanges",
      method: "create",
      data: { currency: "usd", rate: 4, effectiveDate: "2026-03-10" },
    });
  });

  test("saved today is used without asking NBP", async () => {
    saveRate(3, "2026-03-10T08:00:00Z");

    expect(await exchange({ currency: "usd", price: 10 })).toEqual([
      { currency: "pln", price: 30 },
    ]);
    expect(get).not.toHaveBeenCalled();
  });

  test("saved yesterday is replaced with a new one", async () => {
    saveRate(3, "2026-03-09T12:00:00Z");

    expect(await exchange({ currency: "usd", price: 10 })).toEqual([
      { currency: "pln", price: 40 },
    ]);
  });

  // On weekends several rows share the same effectiveDate.
  test("is looked up by the time it was saved", async () => {
    await exchange({ currency: "usd", price: 10 });

    expect(calls.find((c) => c.model === "CurrencyExchanges")).toMatchObject({
      orderBy: "createdAt desc",
    });
  });

  test("falls back to the last saved one when NBP is down", async () => {
    saveRate(3, "2026-03-09T12:00:00Z");
    get.mockRejectedValue(new Error("NBP is down"));

    expect(await exchange({ currency: "usd", price: 10 })).toEqual([
      { currency: "pln", price: 30 },
    ]);
    expect(writes()).toEqual([]);
  });

  test("throws when NBP is down and nothing is saved", async () => {
    get.mockRejectedValue(new Error("NBP is down"));

    await expect(exchange({ currency: "usd", price: 10 })).rejects.toThrow(
      "NBP is down",
    );
  });
});
