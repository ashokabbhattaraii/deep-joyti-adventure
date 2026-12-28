import {
  Controller,
  Get,
  ServiceUnavailableException,
} from '@nestjs/common';
import { AppService } from './app.service.js';
import { PrismaService } from './prisma/prisma.service.js';

@Controller()
export class AppController {
  constructor(
    private readonly appService: AppService,
    private readonly prisma: PrismaService,
  ) {}

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }

  @Get('health')
  async health() {
    const configured = Boolean(process.env.DATABASE_URL?.trim());
    if (!configured) {
      throw new ServiceUnavailableException({
        status: 'error',
        db: 'missing_env',
        hint: 'Set DATABASE_URL on this Vercel API project.',
        timestamp: new Date().toISOString(),
      });
    }

    try {
      await this.prisma.query('SELECT 1');
      return {
        status: 'ok',
        db: 'connected',
        timestamp: new Date().toISOString(),
      };
    } catch (err) {
      console.error(
        '[health] PostgreSQL check failed:',
        err instanceof Error ? err.message : err,
      );
      throw new ServiceUnavailableException({
        status: 'error',
        db: 'disconnected',
        error: err instanceof Error ? err.message : 'Database connection error',
        timestamp: new Date().toISOString(),
      });
    }
  }
}
