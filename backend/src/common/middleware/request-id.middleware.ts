import { randomUUID } from "node:crypto";
import type { RequestHandler } from "express";

declare global {
  namespace Express {
    interface Request {
      id: string | number;
    }
  }
}

export const requestIdMiddleware: RequestHandler = (req, res, next) => {
  req.id = req.header("x-request-id") ?? randomUUID();
  res.setHeader("x-request-id", req.id);
  next();
};
