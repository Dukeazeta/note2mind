import bcrypt from "bcrypt";
import { createHash } from "node:crypto";

const SALT_ROUNDS = 12;

export const hashPassword = (password: string) => bcrypt.hash(password, SALT_ROUNDS);

export const verifyPassword = (password: string, hash: string) => bcrypt.compare(password, hash);

export const sha256 = (value: string) => createHash("sha256").update(value).digest("hex");
