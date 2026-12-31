import { jest, describe, test, expect, beforeEach } from "@jest/globals";
import {
  db,
  calls,
  writes,
  resetDb,
  setFirstRow,
  createRes,
  USER_A,
  USER_B,
} from "./helpers/fakeDb.ts";

jest.unstable_mockModule("../src/prisma/db.ts", () => ({ db }));

const { deleteSubscription, editSubscription, getAllSubscriptions } =
  await import("../src/controllers/subscriptionController.ts");

const SUBSCRIPTION_ID = "cccccccc-0000-4000-8000-000000000003";
// A future billing date, so editing doesn't also bill the subscription.
const nextBillingDate = "2999-01-01";
const subscriptionOfB = { id: SUBSCRIPTION_ID, userId: USER_B.id, nextBillingDate };
const subscriptionOfA = { id: SUBSCRIPTION_ID, userId: USER_A.id, nextBillingDate };

const request = (user: typeof USER_A, body: object = {}) =>
  ({ user, params: { id: SUBSCRIPTION_ID }, body }) as any;

beforeEach(resetDb);

describe("deleteSubscription", () => {
  test("user A cannot delete user B's subscription", async () => {
    setFirstRow("Subscription", subscriptionOfB);
    const res = createRes();

    await deleteSubscription(request(USER_A), res);

    expect(res.status).toHaveBeenCalledWith(403);
    expect(writes()).toEqual([]);
  });

  test("user A can delete their own subscription and its history", async () => {
    setFirstRow("Subscription", subscriptionOfA);
    const res = createRes();

    await deleteSubscription(request(USER_A), res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(writes()).toEqual([
      {
        model: "SubscriptionsHistory",
        method: "deleteAll",
        filter: { subscriptionId: SUBSCRIPTION_ID },
        data: undefined,
      },
      {
        model: "Subscription",
        method: "delete",
        filter: { id: SUBSCRIPTION_ID },
        data: undefined,
      },
    ]);
  });

  test("returns 404 and deletes nothing when the subscription doesn't exist", async () => {
    const res = createRes();

    await deleteSubscription(request(USER_A), res);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(writes()).toEqual([]);
  });
});

describe("editSubscription", () => {
  test("user A cannot edit user B's subscription", async () => {
    setFirstRow("Subscription", subscriptionOfB);
    const res = createRes();

    await editSubscription(request(USER_A, { title: "Hacked", price: 0 }), res);

    expect(res.status).toHaveBeenCalledWith(403);
    expect(writes()).toEqual([]);
  });

  test("user A can edit their own subscription", async () => {
    setFirstRow("Subscription", subscriptionOfA);
    const res = createRes();

    await editSubscription(request(USER_A, { title: "Netflix", nextBillingDate }), res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(writes()).toMatchObject([
      {
        model: "SubscriptionsHistory",
        method: "deleteAll",
        filter: { subscriptionId: SUBSCRIPTION_ID },
      },
      {
        model: "Subscription",
        method: "update",
        filter: { id: SUBSCRIPTION_ID },
      },
    ]);
  });

  test("user A cannot move their subscription to user B", async () => {
    setFirstRow("Subscription", subscriptionOfA);
    const res = createRes();

    await editSubscription(request(USER_A, { userId: USER_B.id, nextBillingDate }), res);

    expect(writes().at(-1)!.data).not.toHaveProperty("userId");
  });

  test("returns 404 and updates nothing when the subscription doesn't exist", async () => {
    const res = createRes();

    await editSubscription(request(USER_A, { title: "Netflix" }), res);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(writes()).toEqual([]);
  });
});

describe("getAllSubscriptions", () => {
  test("only reads the logged-in user's subscriptions", async () => {
    const res = createRes();

    await getAllSubscriptions(request(USER_A), res);

    expect(calls).toEqual([
      { model: "Subscription", method: "all", filter: { userId: USER_A.id }, data: undefined },
    ]);
  });
});
