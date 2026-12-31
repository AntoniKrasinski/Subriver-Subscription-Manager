import { jest, describe, test, expect, beforeEach, afterEach } from "@jest/globals";
import {
  db,
  writes,
  resetDb,
  setFirstRow,
  createRes,
  USER_A,
} from "./helpers/fakeDb.ts";

jest.unstable_mockModule("../src/prisma/db.ts", () => ({ db }));

const { billSubscription } = await import(
  "../src/utils/updateNextBlillingDate.ts"
);
const { editSubscription } = await import(
  "../src/controllers/subscriptionController.ts"
);

const subscription = (fields: object) =>
  ({
    id: "cccccccc-0000-4000-8000-000000000003",
    userId: USER_A.id,
    price: 10,
    currency: "pln",
    billingCycle: "monthly",
    customBillingInterval: null,
    customBillingIntervalUnit: null,
    billingDay: null,
    ...fields,
  }) as any;

const day = (date: string) => new Date(date).toISOString().slice(0, 10);

const billedDays = () =>
  writes()
    .filter((c) => c.model === "SubscriptionsHistory")
    .map((c) => day((c.data as { billingDate: string }).billingDate));

const setToday = (date: string) =>
  jest.useFakeTimers({ now: new Date(`${date}T12:00:00Z`) });

beforeEach(resetDb);
afterEach(() => {
  jest.useRealTimers();
});

describe("billSubscription", () => {
  test("a payment on the 31st uses the last day of shorter months", async () => {
    setToday("2026-05-01");

    const next = await billSubscription(
      subscription({ nextBillingDate: "2026-01-31" }),
    );

    expect(billedDays()).toEqual([
      "2026-01-31",
      "2026-02-28",
      "2026-03-31",
      "2026-04-30",
    ]);
    expect(day(next)).toBe("2026-05-31");
    expect(writes().at(-1)!.data).toMatchObject({ billingDay: 31 });
  });

  test("returns to the saved billing day after a short month", async () => {
    setToday("2026-02-28");

    const next = await billSubscription(
      subscription({ nextBillingDate: "2026-02-28T00:00:00Z", billingDay: 31 }),
    );

    expect(day(next)).toBe("2026-03-31");
  });

  test("a yearly payment on 29 Feb returns to the 29th in a leap year", async () => {
    setToday("2032-01-01");

    const next = await billSubscription(
      subscription({ billingCycle: "yearly", nextBillingDate: "2028-02-29" }),
    );

    expect(billedDays()).toEqual([
      "2028-02-29",
      "2029-02-28",
      "2030-02-28",
      "2031-02-28",
    ]);
    expect(day(next)).toBe("2032-02-29");
  });

  test.each([
    ["month", 3, "2026-02-28"],
    ["year", 1, "2026-11-30"],
  ])("custom cycle in units of %s", async (unit, interval, expected) => {
    setToday("2025-12-01");

    const next = await billSubscription(
      subscription({
        billingCycle: "custom",
        customBillingInterval: interval,
        customBillingIntervalUnit: unit,
        nextBillingDate: "2025-11-30",
      }),
    );

    expect(day(next)).toBe(expected);
  });

  test("the first payment after a free trial ends the trial", async () => {
    setToday("2026-03-10");

    const next = await billSubscription(
      subscription({ isFreeTrial: true, nextBillingDate: "2026-03-10" }),
    );

    expect(billedDays()).toEqual(["2026-03-10"]);
    expect(day(next)).toBe("2026-04-10");
    expect(writes().at(-1)).toMatchObject({
      model: "Subscription",
      method: "update",
      data: { isFreeTrial: false },
    });
  });

  test("an ongoing free trial is not billed or changed", async () => {
    setToday("2026-03-09");

    const next = await billSubscription(
      subscription({ isFreeTrial: true, nextBillingDate: "2026-03-10" }),
    );

    expect(next).toBe("2026-03-10");
    expect(writes()).toEqual([]);
  });
});

describe("editSubscription", () => {
  const edit = async (body: object) => {
    setFirstRow(
      "Subscription",
      subscription({ nextBillingDate: "2999-02-28T00:00:00Z", billingDay: 31 }),
    );
    await editSubscription(
      { user: USER_A, params: { id: "x" }, body } as any,
      createRes(),
    );
    return writes().find((c) => c.model === "Subscription")!.data;
  };

  test("keeps the billing day when the schedule doesn't change", async () => {
    expect(
      await edit({ price: 20, billingCycle: "monthly", nextBillingDate: "2999-02-28" }),
    ).toMatchObject({ billingDay: 31 });
  });

  test("resets the billing day when the date changes", async () => {
    expect(
      await edit({ billingCycle: "monthly", nextBillingDate: "2999-03-15" }),
    ).toMatchObject({ billingDay: null });
  });

  test("resets the billing day when the cycle changes", async () => {
    expect(
      await edit({ billingCycle: "yearly", nextBillingDate: "2999-02-28" }),
    ).toMatchObject({ billingDay: null });
  });

  test("removes only the payments that will be billed again", async () => {
    await edit({ billingCycle: "monthly", nextBillingDate: "2026-03-10" });

    // The history has to be cleaned before the new date is saved and billed.
    expect(writes()[0]).toMatchObject({
      model: "SubscriptionsHistory",
      method: "deleteAll",
      filter: {
        subscriptionId: "x",
        billingDate: { gte: "2026-03-10T00:00:00.000Z" },
      },
    });
  });
});
