import { jest, describe, test, expect, beforeEach } from "@jest/globals";
import jwt from "jsonwebtoken";
import {
  db,
  resetDb,
  setFirstRow,
  createRes,
  USER_A,
} from "./helpers/fakeDb.ts";

jest.unstable_mockModule("../src/prisma/db.ts", () => ({ db }));

const { authMiddleware } = await import("../src/middleware/authMiddleware.ts");

const SECRET = "test-secret";
process.env.JWT_SECRET = SECRET;

const run = async (token?: string) => {
  const req: any = { cookies: token === undefined ? {} : { jwt: token } };
  const res = createRes();
  const next = jest.fn();
  await authMiddleware(req, res, next);
  return { req, res, next };
};

const expectRejected = ({ res, next }: Awaited<ReturnType<typeof run>>) => {
  expect(res.status).toHaveBeenCalledWith(401);
  expect(next).not.toHaveBeenCalled();
};

beforeEach(() => {
  resetDb();
  setFirstRow("User", USER_A);
});

describe("authMiddleware", () => {
  test("lets a valid token through and sets req.user from the database", async () => {
    const result = await run(jwt.sign({ id: USER_A.id }, SECRET));

    expect(result.next).toHaveBeenCalled();
    expect(result.req.user).toEqual(USER_A);
  });

  test("rejects a request without a token", async () => {
    expectRejected(await run());
  });

  test("rejects a malformed token", async () => {
    expectRejected(await run("not-a-jwt"));
  });

  test("rejects a token signed with another secret", async () => {
    expectRejected(await run(jwt.sign({ id: USER_A.id }, "attacker-secret")));
  });

  test("rejects an expired token", async () => {
    const expired = jwt.sign(
      { id: USER_A.id, exp: Math.floor(Date.now() / 1000) - 60 },
      SECRET,
    );
    expectRejected(await run(expired));
  });

  test("rejects an unsigned token (alg: none)", async () => {
    const unsigned = jwt.sign({ id: USER_A.id }, null, { algorithm: "none" });
    expectRejected(await run(unsigned));
  });

  test("rejects a valid token for a user who no longer exists", async () => {
    setFirstRow("User", null);
    expectRejected(await run(jwt.sign({ id: USER_A.id }, SECRET)));
  });
});
