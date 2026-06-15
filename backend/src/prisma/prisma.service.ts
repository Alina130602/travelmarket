import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { PrismaClient } from 'src/generated/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';
import { parseDatabaseUrl } from './database-url';
import { retry } from './retry';

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  private readonly logger = new Logger(PrismaService.name);
  private readonly pool: Pool;

  constructor() {
    const databaseUrl = process.env.DATABASE_URL;
    if (!databaseUrl) {
      throw new Error('DATABASE_URL is not set');
    }

    const { connectionString, schema } = parseDatabaseUrl(databaseUrl);
    const pool = new Pool({ connectionString });

    super({
      adapter: new PrismaPg(pool, { schema }),
    });

    this.pool = pool;
  }

  async onModuleInit() {
    await retry(() => this.$connect(), {
      label: 'database connect',
      attempts: 15,
      delayMs: 2000,
    });
    this.logger.log('Connected to PostgreSQL');
  }

  async onModuleDestroy() {
    await this.$disconnect();
    await this.pool.end();
  }
}
