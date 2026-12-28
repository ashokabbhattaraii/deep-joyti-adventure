import { Injectable, OnModuleDestroy } from '@nestjs/common';
import pg from 'pg';
import { db } from './db.js';

function isRemotePostgres(url?: string): boolean {
  if (!url) return false;
  try {
    const host = new URL(url).hostname;
    return host !== 'localhost' && host !== '127.0.0.1' && host !== '::1';
  } catch {
    return false;
  }
}

@Injectable()
export class PrismaService implements OnModuleDestroy {
  readonly client = db;
  private readonly pool: pg.Pool;

  constructor() {
    const connectionString = process.env.DATABASE_URL?.trim();
    if (!connectionString) {
      console.error('[PrismaService] DATABASE_URL is not set.');
    }

    const useSsl = isRemotePostgres(connectionString);
    this.pool = new pg.Pool({
      connectionString,
      max: process.env.VERCEL ? 3 : 10,
      idleTimeoutMillis: 10_000,
      connectionTimeoutMillis: 5_000,
      ...(useSsl ? { ssl: { rejectUnauthorized: false } } : {}),
    });

    this.pool.on('error', (err) => {
      console.error('[PrismaService] Idle pool error:', err.message);
    });
  }

  async query<T extends pg.QueryResultRow = pg.QueryResultRow>(
    text: string,
    values?: unknown[],
  ): Promise<pg.QueryResult<T>> {
    return this.pool.query<T>(text, values);
  }

  async onModuleDestroy() {
    await this.pool.end();
    await this.client.close?.();
  }
}
