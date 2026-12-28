import {
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import {
  createSessionToken,
  hashToken,
  verifyPassword,
} from '../common/password.util.js';
import { requireObject, requireString } from '../common/validation.js';

const SESSION_TTL_MS = 1000 * 60 * 60 * 8; // 8 hours
const MAX_ATTEMPTS = 5;
const WINDOW_MS = 1000 * 60 * 15; // 15 minutes

type AttemptState = { count: number; resetAt: number };
const loginAttempts = new Map<string, AttemptState>();

export type PublicUser = {
  id: number;
  email: string;
  name: string;
  role: string;
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
};

type UserAuthRow = {
  id: number;
  email: string;
  name: string;
  role: string;
  passwordHash: string;
  isActive: boolean;
  lastLoginAt: Date | null;
  createdAt: Date;
};

export function toPublicUser(row: Omit<UserAuthRow, 'passwordHash'>): PublicUser {
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    role: row.role,
    isActive: row.isActive,
    lastLoginAt: row.lastLoginAt
      ? row.lastLoginAt instanceof Date
        ? row.lastLoginAt.toISOString()
        : String(row.lastLoginAt)
      : null,
    createdAt:
      row.createdAt instanceof Date
        ? row.createdAt.toISOString()
        : String(row.createdAt),
  };
}

@Injectable()
export class AuthService {
  constructor(private readonly prisma: PrismaService) {}

  private checkRateLimit(key: string) {
    const now = Date.now();
    const state = loginAttempts.get(key);
    if (!state || now > state.resetAt) return;
    if (state.count >= MAX_ATTEMPTS) {
      const mins = Math.max(1, Math.ceil((state.resetAt - now) / 60000));
      throw new UnauthorizedException(
        `Too many failed attempts. Try again in ${mins} minute${mins === 1 ? '' : 's'}.`,
      );
    }
  }

  private recordFailure(key: string) {
    const now = Date.now();
    const state = loginAttempts.get(key);
    if (!state || now > state.resetAt) {
      loginAttempts.set(key, { count: 1, resetAt: now + WINDOW_MS });
      return;
    }
    state.count += 1;
  }

  async login(
    body: unknown,
    ip?: string,
  ): Promise<{ token: string; expiresAt: string; user: PublicUser }> {
    const data = requireObject(body);
    const email = requireString(data, 'email').toLowerCase();
    const password = requireString(data, 'password');

    const rateKey = `${email}:${ip ?? 'local'}`;
    this.checkRateLimit(rateKey);

    const { rows } = await this.prisma.query<UserAuthRow>(
      `SELECT "id", "email", "name", "role", "passwordHash", "isActive", "lastLoginAt", "createdAt"
       FROM "User" WHERE lower("email") = $1`,
      [email],
    );
    const user = rows[0];
    if (!user || !user.isActive || !verifyPassword(password, user.passwordHash)) {
      this.recordFailure(rateKey);
      throw new UnauthorizedException('Invalid email or password.');
    }

    loginAttempts.delete(rateKey);

    const token = createSessionToken();
    const tokenHash = hashToken(token);
    const expiresAt = new Date(Date.now() + SESSION_TTL_MS);

    await this.prisma.query(
      `INSERT INTO "Session" ("tokenHash", "userId", "expiresAt") VALUES ($1, $2, $3)`,
      [tokenHash, user.id, expiresAt],
    );
    const updated = await this.prisma.query<Omit<UserAuthRow, 'passwordHash'>>(
      `UPDATE "User" SET "lastLoginAt" = now(), "updatedAt" = now()
       WHERE "id" = $1
       RETURNING "id", "email", "name", "role", "isActive", "lastLoginAt", "createdAt"`,
      [user.id],
    );

    return {
      token,
      expiresAt: expiresAt.toISOString(),
      user: toPublicUser(updated.rows[0] ?? user),
    };
  }

  async logout(token?: string): Promise<{ ok: true }> {
    if (token) {
      await this.prisma.query(`DELETE FROM "Session" WHERE "tokenHash" = $1`, [
        hashToken(token),
      ]);
    }
    return { ok: true };
  }

  async me(token?: string): Promise<{ user: PublicUser }> {
    if (!token) throw new UnauthorizedException('Missing session token');
    const { rows } = await this.prisma.query<Omit<UserAuthRow, 'passwordHash'>>(
      `SELECT u."id", u."email", u."name", u."role", u."isActive", u."lastLoginAt", u."createdAt"
       FROM "Session" s
       JOIN "User" u ON u."id" = s."userId"
       WHERE s."tokenHash" = $1 AND s."expiresAt" > now() AND u."isActive" = true`,
      [hashToken(token)],
    );
    const user = rows[0];
    if (!user) throw new UnauthorizedException('Invalid or expired session');
    return { user: toPublicUser(user) };
  }
}
