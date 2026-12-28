import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { timingSafeEqual } from 'node:crypto';
import type { Request } from 'express';
import { PrismaService } from '../prisma/prisma.service.js';
import { hashToken } from './password.util.js';

/**
 * Protects write/admin endpoints.
 * Accepts either:
 *  1. Matching `x-admin-api-key` header (when ADMIN_API_KEY is configured), or
 *  2. A valid `Authorization: Bearer <token>` session belonging to an active admin/editor.
 */
@Injectable()
export class AdminApiKeyGuard implements CanActivate {
  constructor(private readonly prisma: PrismaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<Request>();

    const expectedKey = process.env.ADMIN_API_KEY;
    const providedKey = req.header('x-admin-api-key');
    if (expectedKey && providedKey) {
      const a = Buffer.from(providedKey);
      const b = Buffer.from(expectedKey);
      if (a.length === b.length && timingSafeEqual(a, b)) {
        return true;
      }
      throw new UnauthorizedException('Invalid admin API key');
    }

    const authHeader = req.header('authorization');
    if (authHeader?.startsWith('Bearer ')) {
      const token = authHeader.slice(7).trim();
      if (token) {
        const tokenHash = hashToken(token);
        const { rows } = await this.prisma.query<{
          role: string;
          isActive: boolean;
        }>(
          `SELECT u."role", u."isActive"
           FROM "Session" s
           JOIN "User" u ON u."id" = s."userId"
           WHERE s."tokenHash" = $1 AND s."expiresAt" > now()`,
          [tokenHash],
        );
        const user = rows[0];
        if (user && user.isActive && (user.role === 'admin' || user.role === 'editor')) {
          return true;
        }
      }
      throw new UnauthorizedException('Invalid or expired session');
    }

    if (!expectedKey) {
      throw new UnauthorizedException('Authentication required');
    }

    throw new UnauthorizedException('Missing admin API key or session token');
  }
}
