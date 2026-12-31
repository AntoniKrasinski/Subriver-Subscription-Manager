import { jest, describe, test, expect, beforeEach } from "@jest/globals";
import {
  db,
  calls,
  writes,
  resetDb,
  createRes,
  USER_A,
  USER_B,
} from "./helpers/fakeDb.ts";

jest.unstable_mockModule("../src/prisma/db.ts", () => ({ db }));

const { deleteAccount, changeName } = await import(
  "../src/controllers/accountControler.ts"
);
const { setPreferences, getPreferences, editPreferences } = await import(
  "../src/controllers/preferencesController.ts"
);

// User A sends user B's id everywhere they could: the controllers must use
// only req.user, which comes from the verified token.
const requestFromA = (body: object = {}) =>
  ({
    user: USER_A,
    body: { userId: USER_B.id, id: USER_B.id, ...body },
    params: { id: USER_B.id, userId: USER_B.id },
    query: { userId: USER_B.id },
  }) as any;

const filters = () => calls.map((c) => c.filter);

beforeEach(resetDb);

describe("deleteAccount", () => {
  test("deletes only user A's data, even when user B's id is sent", async () => {
    const res = createRes();

    await deleteAccount(requestFromA(), res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(writes().map((c) => [c.model, c.filter])).toEqual([
      ["RefreshToken", { userId: USER_A.id }],
      ["UserPreferences", { userId: USER_A.id }],
      ["SubscriptionsHistory", { userId: USER_A.id }],
      ["Subscription", { userId: USER_A.id }],
      ["Notification", { userId: USER_A.id }],
      ["User", { id: USER_A.id }],
    ]);
  });
});

describe("changeName", () => {
  test("renames only user A, even when user B's id is sent", async () => {
    const res = createRes();

    await changeName(requestFromA({ newUserName: "New name" }), res);

    expect(writes()).toEqual([
      {
        model: "User",
        method: "update",
        filter: { id: USER_A.id },
        data: { name: "New name" },
      },
    ]);
  });
});

describe("preferences", () => {
  test("setPreferences updates only user A's preferences", async () => {
    await setPreferences(requestFromA({ currency: "usd" }), createRes());

    expect(filters()).toEqual([{ userId: USER_A.id }]);
  });

  test("editPreferences updates only user A's preferences", async () => {
    await editPreferences(requestFromA({ currency: "usd" }), createRes());

    expect(filters()).toEqual([{ userId: USER_A.id }]);
  });

  test("getPreferences reads only user A's preferences", async () => {
    await getPreferences(requestFromA(), createRes());

    expect(filters()).toEqual([{ userId: USER_A.id }]);
  });
});
