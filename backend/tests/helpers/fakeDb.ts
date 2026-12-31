import { jest } from "@jest/globals";

// A stand-in for the Prisma client that records every query instead of
// touching a database. Tests read `calls` to check which rows a controller
// filtered on and whether it wrote anything.

export interface Call {
  model: string;
  method: string;
  filter: unknown;
  data?: unknown;
  orderBy?: string;
}

export const calls: Call[] = [];
const firstRows: Record<string, unknown> = {};

// The row `.first()` returns for a model; null by default.
export const setFirstRow = (model: string, row: unknown) => {
  firstRows[model] = row;
};

export const resetDb = () => {
  calls.length = 0;
  for (const model of Object.keys(firstRows)) delete firstRows[model];
};

export const writes = () =>
  calls.filter((c) => !["first", "all"].includes(c.method));

// Turns `(row) => row.createdAt.desc()` into "createdAt desc".
const readOrderBy = (select: (row: any) => string) =>
  select(
    new Proxy(
      {},
      {
        get: (_, column) => ({
          asc: () => `${String(column)} asc`,
          desc: () => `${String(column)} desc`,
        }),
      },
    ),
  );

// Turns `(row) => row.price.gte(5)` into { price: { gte: 5 } }.
const readCondition = (select: (row: any) => object) =>
  select(
    new Proxy(
      {},
      {
        get: (_, column) => ({
          gte: (value: unknown) => ({ [column]: { gte: value } }),
        }),
      },
    ),
  );

const createModel = (model: string) => {
  const record = (
    method: string,
    filter: unknown,
    data?: unknown,
    orderBy?: string,
  ) => calls.push({ model, method, filter, data, orderBy });

  const createQuery = (filter: object, orderBy?: string) => ({
    where: (select: (row: any) => object) =>
      createQuery({ ...filter, ...readCondition(select) }, orderBy),
    orderBy: (select: (row: any) => string) =>
      createQuery(filter, readOrderBy(select)),
    first: async () => {
      record("first", filter, undefined, orderBy);
      return firstRows[model] ?? null;
    },
    all: async () => {
      record("all", filter, undefined, orderBy);
      return [];
    },
    update: async (data: unknown) => record("update", filter, data),
    updateAll: async (data: unknown) => record("updateAll", filter, data),
    delete: async () => record("delete", filter),
    deleteAll: async () => record("deleteAll", filter),
  });

  return {
    create: async (data: unknown) => record("create", undefined, data),
    first: async (filter: unknown) => {
      record("first", filter);
      return firstRows[model] ?? null;
    },
    where: (filter: object) => createQuery(filter),
  };
};

const orm = {
  public: {
    User: createModel("User"),
    RefreshToken: createModel("RefreshToken"),
    Subscription: createModel("Subscription"),
    SubscriptionsHistory: createModel("SubscriptionsHistory"),
    UserPreferences: createModel("UserPreferences"),
    Notification: createModel("Notification"),
    CurrencyExchanges: createModel("CurrencyExchanges"),
  },
};

export const db = {
  orm,
  transaction: async (callback: (tx: { orm: typeof orm }) => unknown) =>
    callback({ orm }),
};

// A minimal Express response that records status and body.
export const createRes = () => {
  const res: any = {};
  res.status = jest.fn(() => res);
  res.json = jest.fn(() => res);
  res.cookie = jest.fn(() => res);
  return res;
};

export const USER_A = { id: "aaaaaaaa-0000-4000-8000-000000000001", name: "A", email: "a@example.com" };
export const USER_B = { id: "bbbbbbbb-0000-4000-8000-000000000002", name: "B", email: "b@example.com" };
