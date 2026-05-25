import { prisma } from "../../config/prisma";
import { AppError } from "../../common/errors/app-error";
import { hashPassword, sha256, verifyPassword } from "../../common/utils/hash";
import { signAccessToken, signRefreshToken, verifyRefreshToken } from "../../common/utils/tokens";

type AuthInput = {
  email: string;
  password: string;
  name?: string;
};

const publicUser = (user: { id: string; email: string; name: string | null; role: "STUDENT" | "ADMIN" }) => ({
  id: user.id,
  email: user.email,
  name: user.name,
  role: user.role
});

const daysFromNow = (days: number) => new Date(Date.now() + days * 24 * 60 * 60 * 1000);

const createTokenPair = async (user: { id: string; email: string; role: "STUDENT" | "ADMIN" }) => {
  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user);

  await prisma.refreshToken.create({
    data: {
      userId: user.id,
      tokenHash: sha256(refreshToken),
      expiresAt: daysFromNow(30)
    }
  });

  return { accessToken, refreshToken };
};

export const authService = {
  async register(input: AuthInput) {
    const existing = await prisma.user.findUnique({ where: { email: input.email } });
    if (existing) throw new AppError(409, "AUTH_EMAIL_TAKEN", "An account already exists for this email.");

    const user = await prisma.user.create({
      data: {
        email: input.email,
        name: input.name,
        passwordHash: await hashPassword(input.password)
      }
    });

    return {
      user: publicUser(user),
      ...(await createTokenPair(user))
    };
  },

  async login(input: AuthInput) {
    const user = await prisma.user.findUnique({ where: { email: input.email } });
    if (!user) throw new AppError(401, "AUTH_INVALID_CREDENTIALS", "Invalid email or password.");

    const valid = await verifyPassword(input.password, user.passwordHash);
    if (!valid) throw new AppError(401, "AUTH_INVALID_CREDENTIALS", "Invalid email or password.");

    return {
      user: publicUser(user),
      ...(await createTokenPair(user))
    };
  },

  async refresh(refreshToken: string) {
    const payload = verifyRefreshToken(refreshToken);
    const userId = payload.sub;
    if (typeof userId !== "string") throw new AppError(401, "AUTH_TOKEN_INVALID", "Invalid refresh token.");

    const storedToken = await prisma.refreshToken.findFirst({
      where: {
        userId,
        tokenHash: sha256(refreshToken),
        revokedAt: null,
        expiresAt: { gt: new Date() }
      },
      include: { user: true }
    });

    if (!storedToken) throw new AppError(401, "AUTH_TOKEN_INVALID", "Invalid refresh token.");

    await prisma.refreshToken.update({
      where: { id: storedToken.id },
      data: { revokedAt: new Date() }
    });

    return {
      user: publicUser(storedToken.user),
      ...(await createTokenPair(storedToken.user))
    };
  },

  async logout(refreshToken: string) {
    await prisma.refreshToken.updateMany({
      where: { tokenHash: sha256(refreshToken), revokedAt: null },
      data: { revokedAt: new Date() }
    });
  }
};
