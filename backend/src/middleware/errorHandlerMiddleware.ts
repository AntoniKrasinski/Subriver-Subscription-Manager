import type { Request, Response, NextFunction } from "express";
export const errorHandlerMiddleware = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  if (res.headersSent) return next(err);
  
  if (err.status >= 400 && err.status < 500) {
    return res.status(err.status).json({ error: "Invalid request." });
  }

  console.log(err);
  res.status(500).json({ error: "Something went wrong." });
};
