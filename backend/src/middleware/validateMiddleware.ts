import type { Request, Response, NextFunction } from "express";
import type { ZodType } from "zod";

interface Schemas {
  body?: ZodType;
  params?: ZodType;
  query?: ZodType;
}

export const validate =
  (schemas: Schemas) =>
  // Request<any> lets it sit before handlers with typed params (Request<SubscriptionParams>).
  (req: Request<any>, res: Response, next: NextFunction) => {
    for (const key of ["params", "query", "body"] as const) {
      const schema = schemas[key];
      if (!schema) continue;

      const result = schema.safeParse(req[key]);
      if (!result.success) {
        const issue = result.error.issues[0];
        const field = issue.path.join(".");
        return res
          .status(400)
          .json({ error: field ? `${field}: ${issue.message}` : issue.message });
      }

      // req.query is read-only in Express 5, so only the body is replaced.
      // Replacing it drops fields the schema doesn't know.
      if (key === "body") req.body = result.data;
    }

    next();
  };
