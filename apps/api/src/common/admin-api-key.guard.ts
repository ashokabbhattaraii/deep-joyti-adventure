import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { timingSafeEqual } from 'node:crypto';
import type { Request } from 'express';
import { PrismaService } from '../prisma/prisma.service.js';
import { hashToken } from './password.util.js';

/**
 * Protects admin endpoints with clear role-based access control:
 *  - `x-admin-api-key` header (server-to-server, full access when configured)
 *  - `Authorization: Bearer <token>` session for active users:
 *      - `admin`: full read/write access including user management
 *      - `editor`: full read + content/media/review/inquiry write access (cannot mutate `/users`)
 *      - `viewer`: read-only (`GET`/`HEAD`) access to admin views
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
      if (!token) {
        throw new UnauthorizedException('Invalid or expired session');
      }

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
      if (!user || !user.isActive) {
        throw new UnauthorizedException('Invalid or expired session');
      }

      const role = user.role;
      const method = (req.method || 'GET').toUpperCase();
      const isRead = method === 'GET' || method === 'HEAD' || method === 'OPTIONS';
      const path = (req.originalUrl || req.url || '').split('?')[0] ?? '';
      const isUsersMutation = !isRead && /^\/users(\/|$)/.test(path);

      if (role === 'admin') {
        return true;
      }

      if (role === 'editor') {
        if (isUsersMutation) {
          throw new ForbiddenException(
            'Only admins can create, edit, or delete user accounts.',
          );
        }
        return true;
      }

      if (role === 'viewer') {
        if (isRead) {
          return true;
        }
        throw new ForbiddenException(
          'Your role (viewer) has read-only access.',
        );
      }

      throw new ForbiddenException(
        `Your role (${role}) does not have permission for this action.`,
      );
    }

    if (!expectedKey) {
      throw new UnauthorizedException('Authentication required');
    }

    throw new UnauthorizedException('Missing admin API key or session token');
  }
}
