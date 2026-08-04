import { Injectable, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '../../../generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

@Injectable()
export class DatabaseService extends PrismaClient implements OnModuleInit {
  constructor() {
    const databseUrl =
      process.env.NODE_ENV === 'production'
        ? process.env.DATABASE_URL_PROD
        : process.env.DATABASE_URL_DEV;
    const adapter = new PrismaPg({
      connectionString: databseUrl,
    });

    super({ adapter });
  }

  async onModuleInit() {
    await this.$connect();
  }
}
