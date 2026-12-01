import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  // Connect to the database when the app starts
  async onModuleInit() {
    await this.$connect();
  }

  // Close the connection when the app stops
  async onModuleDestroy() {
    await this.$disconnect();
  }
}
