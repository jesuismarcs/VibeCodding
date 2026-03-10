import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { config } from '../config/index.js';
import { prisma } from '../lib/prisma.js';
import { ConflictError, UnauthorizedError, NotFoundError } from '../errors/index.js';
import type { AuthPayload } from '../middleware/auth.js';

const SALT_ROUNDS = 12;

// --- Token generation ---

function generateAccessToken(payload: AuthPayload): string {
  return jwt.sign(payload, config.jwt.secret, {
    expiresIn: config.jwt.expiresIn as any,
  });
}

function generateRefreshToken(): string {
  return crypto.randomBytes(40).toString('hex');
}

function parseExpiry(expiry: string): Date {
  const match = expiry.match(/^(\d+)([smhd])$/);
  if (!match) throw new Error(`Invalid expiry format: ${expiry}`);

  const value = parseInt(match[1]);
  const unit = match[2];
  const ms = {
    s: 1000,
    m: 60 * 1000,
    h: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000,
  }[unit]!;

  return new Date(Date.now() + value * ms);
}

// --- System categories seeding ---

const SYSTEM_CATEGORIES = [
  { name: 'Salary', icon: 'briefcase', color: '#22c55e', type: 'income' as const },
  { name: 'Freelance', icon: 'laptop', color: '#06b6d4', type: 'income' as const },
  { name: 'Investments', icon: 'trending-up', color: '#8b5cf6', type: 'income' as const },
  { name: 'Other Income', icon: 'plus-circle', color: '#14b8a6', type: 'income' as const },
  { name: 'Food & Dining', icon: 'utensils', color: '#f97316', type: 'expense' as const },
  { name: 'Transport', icon: 'car', color: '#3b82f6', type: 'expense' as const },
  { name: 'Housing', icon: 'home', color: '#ef4444', type: 'expense' as const },
  { name: 'Utilities', icon: 'zap', color: '#eab308', type: 'expense' as const },
  { name: 'Entertainment', icon: 'film', color: '#ec4899', type: 'expense' as const },
  { name: 'Shopping', icon: 'shopping-bag', color: '#a855f7', type: 'expense' as const },
  { name: 'Health', icon: 'heart', color: '#10b981', type: 'expense' as const },
  { name: 'Education', icon: 'book', color: '#6366f1', type: 'expense' as const },
  { name: 'Subscriptions', icon: 'repeat', color: '#f43f5e', type: 'expense' as const },
  { name: 'Travel', icon: 'plane', color: '#0ea5e9', type: 'expense' as const },
  { name: 'Other Expenses', icon: 'more-horizontal', color: '#78716c', type: 'expense' as const },
];

// --- Auth Service ---

export const authService = {
  async register(email: string, password: string, name: string) {
    // Check if user exists
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      throw new ConflictError('An account with this email already exists');
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

    // Create user with subscription and default categories
    const user = await prisma.user.create({
      data: {
        email,
        name,
        passwordHash,
        subscription: {
          create: { plan: 'free', status: 'active' },
        },
        categories: {
          createMany: {
            data: SYSTEM_CATEGORIES.map((cat, i) => ({
              ...cat,
              isSystem: true,
              sortOrder: i,
            })),
          },
        },
      },
      select: {
        id: true,
        email: true,
        name: true,
        avatarUrl: true,
        currencyDefault: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    // Generate tokens
    const accessToken = generateAccessToken({ userId: user.id, email: user.email });
    const refreshTokenStr = generateRefreshToken();

    await prisma.refreshToken.create({
      data: {
        userId: user.id,
        token: refreshTokenStr,
        expiresAt: parseExpiry(config.jwt.refreshExpiresIn),
      },
    });

    return { user, accessToken, refreshToken: refreshTokenStr };
  },

  async login(email: string, password: string) {
    const user = await prisma.user.findUnique({
      where: { email, deletedAt: null },
    });

    if (!user) {
      throw new UnauthorizedError('Invalid email or password');
    }

    const isValidPassword = await bcrypt.compare(password, user.passwordHash);
    if (!isValidPassword) {
      throw new UnauthorizedError('Invalid email or password');
    }

    const accessToken = generateAccessToken({ userId: user.id, email: user.email });
    const refreshTokenStr = generateRefreshToken();

    await prisma.refreshToken.create({
      data: {
        userId: user.id,
        token: refreshTokenStr,
        expiresAt: parseExpiry(config.jwt.refreshExpiresIn),
      },
    });

    const { passwordHash: _, ...userWithoutPassword } = user;

    return {
      user: userWithoutPassword,
      accessToken,
      refreshToken: refreshTokenStr,
    };
  },

  async refreshAccessToken(refreshTokenStr: string) {
    const storedToken = await prisma.refreshToken.findUnique({
      where: { token: refreshTokenStr },
      include: { user: true },
    });

    if (!storedToken || storedToken.expiresAt < new Date()) {
      if (storedToken) {
        await prisma.refreshToken.delete({ where: { id: storedToken.id } });
      }
      throw new UnauthorizedError('Refresh token is invalid or expired');
    }

    // Rotate refresh token
    await prisma.refreshToken.delete({ where: { id: storedToken.id } });

    const newAccessToken = generateAccessToken({
      userId: storedToken.user.id,
      email: storedToken.user.email,
    });

    const newRefreshTokenStr = generateRefreshToken();
    await prisma.refreshToken.create({
      data: {
        userId: storedToken.user.id,
        token: newRefreshTokenStr,
        expiresAt: parseExpiry(config.jwt.refreshExpiresIn),
      },
    });

    return { accessToken: newAccessToken, refreshToken: newRefreshTokenStr };
  },

  async logout(refreshTokenStr: string) {
    await prisma.refreshToken.deleteMany({ where: { token: refreshTokenStr } });
  },

  async getProfile(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId, deletedAt: null },
      select: {
        id: true,
        email: true,
        name: true,
        avatarUrl: true,
        currencyDefault: true,
        createdAt: true,
        updatedAt: true,
        subscription: {
          select: { plan: true, status: true, currentPeriodEnd: true },
        },
      },
    });

    if (!user) {
      throw new NotFoundError('User not found');
    }

    return user;
  },
};
