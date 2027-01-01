import "express";
import { Char } from "@prisma/orm-postgres/target/codec-types";
import type { RateLimitInfo } from "express-rate-limit";

declare global {
  namespace Express {
    interface Request {
      user: {
        id: Char<36>;
        name: string;
        email: string;
      };
      rateLimit?: RateLimitInfo;
    }
  }
}

export {};
