// Injectable means this class can be used by other parts of your NestJS app
import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from 'generated/prisma/client';
// We import PrismaClient, which has all the built-in database functions


@Injectable()
// By adding "extends PrismaClient", our service now has access to prisma.user.findMany(), etc.
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  
  // onModuleInit runs automatically when your NestJS app starts up
  async onModuleInit() {
    // This opens the connection to your database
    await this.$connect();
    // You can also log a message here to know it connected successfully
    console.log('✅ Database connected successfully!');
  }

// onModuleDestroy runs automatically when you stop your NestJS app (Ctrl+C)
  async onModuleDestroy() {
    // This safely closes the database connection so you don't leave hanging connections
    await this.$disconnect();
  }
}