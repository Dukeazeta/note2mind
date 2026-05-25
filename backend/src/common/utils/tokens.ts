import jwt, { type SignOptions } from "jsonwebtoken";
import { env } from "../../config/env";

type TokenUser = {
  id: string;
  email: string;
  role: "STUDENT" | "ADMIN";
};

export const signAccessToken = (user: TokenUser) =>
  jwt.sign(user, env.JWT_ACCESS_SECRET, {
    expiresIn: env.JWT_ACCESS_EXPIRES_IN
  } as SignOptions);

export const signRefreshToken = (user: TokenUser) =>
  jwt.sign({ sub: user.id }, env.JWT_REFRESH_SECRET, {
    expiresIn: env.JWT_REFRESH_EXPIRES_IN
  } as SignOptions);

export const verifyAccessToken = (token: string) =>
  jwt.verify(token, env.JWT_ACCESS_SECRET) as TokenUser & jwt.JwtPayload;

export const verifyRefreshToken = (token: string) =>
  jwt.verify(token, env.JWT_REFRESH_SECRET) as jwt.JwtPayload;
