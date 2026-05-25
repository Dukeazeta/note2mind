import type { RequestHandler } from "express";
import { prisma } from "../../config/prisma";
import { AppError } from "../../common/errors/app-error";
import { verifyAccessToken } from "../../common/utils/tokens";

export const requireAuth: RequestHandler = async (req, _res, next) => {
  try {
    const header = req.header("authorization");
    const token = header?.startsWith("Bearer ") ? header.slice("Bearer ".length) : null;
    if (!token) throw new AppError(401, "AUTH_REQUIRED", "Authentication is required.");

    const payload = verifyAccessToken(token);
    const user = await prisma.user.findUnique({
      where: { id: payload.id },
      select: { id: true, email: true, role: true }
    });

    if (!user) throw new AppError(401, "AUTH_USER_NOT_FOUND", "Authenticated user no longer exists.");

    req.user = user;
    next();
  } catch (error) {
    next(error instanceof AppError ? error : new AppError(401, "AUTH_TOKEN_INVALID", "Invalid access token."));
  }
};
