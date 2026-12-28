import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { hashPassword } from '../common/password.util.js';
import {
  isUniqueViolation,
  optionalBoolean,
  requireObject,
  requireString,
} from '../common/validation.js';
import { toPublicUser, type PublicUser } from '../auth/auth.service.js';

const VALID_ROLES = ['admin', 'editor', 'viewer'] as const;

type UserRow = {
  id: number;
  email: string;
  name: string;
  role: string;
  isActive: boolean;
  lastLoginAt: Date | null;
  createdAt: Date;
};

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(): Promise<PublicUser[]> {
    const { rows } = await this.prisma.query<UserRow>(
      `SELECT "id", "email", "name", "role", "isActive", "lastLoginAt", "createdAt"
       FROM "User" ORDER BY "id" ASC`,
    );
    return rows.map(toPublicUser);
  }

  async findOne(id: number): Promise<PublicUser> {
    const { rows } = await this.prisma.query<UserRow>(
      `SELECT "id", "email", "name", "role", "isActive", "lastLoginAt", "createdAt"
       FROM "User" WHERE "id" = $1`,
      [id],
    );
    const row = rows[0];
    if (!row) throw new NotFoundException(`User #${id} not found`);
    return toPublicUser(row);
  }

  async create(body: unknown): Promise<PublicUser> {
    const d = requireObject(body);
    const email = requireString(d, 'email').toLowerCase();
    const name = requireString(d, 'name');
    const password = requireString(d, 'password');
    if (password.length < 8) {
      throw new BadRequestException('Password must be at least 8 characters');
    }
    const role = 'role' in d ? requireString(d, 'role') : 'editor';
    if (!(VALID_ROLES as readonly string[]).includes(role)) {
      throw new BadRequestException(
        `role must be one of: ${VALID_ROLES.join(', ')}`,
      );
    }
    const isActive = optionalBoolean(d, 'isActive') ?? true;
    const passwordHash = hashPassword(password);

    try {
      const { rows } = await this.prisma.query<UserRow>(
        `INSERT INTO "User" ("email", "name", "role", "passwordHash", "isActive", "updatedAt")
         VALUES ($1, $2, $3, $4, $5, now())
         RETURNING "id", "email", "name", "role", "isActive", "lastLoginAt", "createdAt"`,
        [email, name, role, passwordHash, isActive],
      );
      return toPublicUser(rows[0]!);
    } catch (err) {
      if (isUniqueViolation(err)) {
        throw new ConflictException(`User "${email}" already exists`);
      }
      throw err;
    }
  }

  async update(id: number, body: unknown): Promise<PublicUser> {
    const existing = await this.prisma.query<
      UserRow & { passwordHash: string }
    >(
      `SELECT "id", "email", "name", "role", "passwordHash", "isActive", "lastLoginAt", "createdAt"
       FROM "User" WHERE "id" = $1`,
      [id],
    );
    const cur = existing.rows[0];
    if (!cur) throw new NotFoundException(`User #${id} not found`);

    const d = requireObject(body);
    const email =
      'email' in d ? requireString(d, 'email').toLowerCase() : cur.email;
    const name = 'name' in d ? requireString(d, 'name') : cur.name;
    const role = 'role' in d ? requireString(d, 'role') : cur.role;
    if (!(VALID_ROLES as readonly string[]).includes(role)) {
      throw new BadRequestException(
        `role must be one of: ${VALID_ROLES.join(', ')}`,
      );
    }
    const isActive =
      'isActive' in d ? optionalBoolean(d, 'isActive') ?? cur.isActive : cur.isActive;

    let passwordHash = cur.passwordHash;
    if (typeof d.password === 'string' && d.password.trim().length > 0) {
      if (d.password.trim().length < 8) {
        throw new BadRequestException('Password must be at least 8 characters');
      }
      passwordHash = hashPassword(d.password.trim());
    }

    try {
      const { rows } = await this.prisma.query<UserRow>(
        `UPDATE "User"
         SET "email" = $2, "name" = $3, "role" = $4,
             "passwordHash" = $5, "isActive" = $6, "updatedAt" = now()
         WHERE "id" = $1
         RETURNING "id", "email", "name", "role", "isActive", "lastLoginAt", "createdAt"`,
        [id, email, name, role, passwordHash, isActive],
      );
      if (!isActive) {
        await this.prisma.query(`DELETE FROM "Session" WHERE "userId" = $1`, [
          id,
        ]);
      }
      return toPublicUser(rows[0]!);
    } catch (err) {
      if (isUniqueViolation(err)) {
        throw new ConflictException(`User "${email}" already exists`);
      }
      throw err;
    }
  }

  async remove(id: number): Promise<{ deleted: true; id: number }> {
    const admins = await this.prisma.query<{ count: string }>(
      `SELECT count(*)::text AS count FROM "User" WHERE "role" = 'admin'`,
    );
    const target = await this.prisma.query<{ role: string }>(
      `SELECT "role" FROM "User" WHERE "id" = $1`,
      [id],
    );
    if (!target.rows[0]) throw new NotFoundException(`User #${id} not found`);
    if (
      target.rows[0].role === 'admin' &&
      Number(admins.rows[0]?.count ?? 0) <= 1
    ) {
      throw new BadRequestException('Cannot delete the last admin user');
    }

    await this.prisma.query(`DELETE FROM "Session" WHERE "userId" = $1`, [id]);
    await this.prisma.query(`DELETE FROM "User" WHERE "id" = $1`, [id]);
    return { deleted: true, id };
  }
}
