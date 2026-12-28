import { Injectable, OnModuleDestroy } from '@nestjs/common';
import pg from 'pg';
import { db } from './db.js';

@Injectable()
export class PrismaService implements OnModuleDestroy {
  readonly client = db;
  private readonly pool: pg.Pool;

  constructor() {
    this.pool = new pg.Pool({
      connectionString: process.env.DATABASE_URL,
      max: 10,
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
