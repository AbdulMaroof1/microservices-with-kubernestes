import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { AppModule } from './app.module';
import { PrismaExceptionFilter } from './common/filters/prisma-exception.filter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Validate every request body against its DTO
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Map Prisma errors (P2002, P2025) to HTTP responses
  app.useGlobalFilters(new PrismaExceptionFilter());

  // Kafka consumer: same app also listens to topics (@EventPattern handlers)
  const config = app.get(ConfigService);
  app.connectMicroservice<MicroserviceOptions>({
    transport: Transport.KAFKA,
    options: {
      client: {
        clientId: 'order-service',
        brokers: config.getOrThrow<string>('KAFKA_BROKERS').split(','),
      },
      consumer: {
        groupId: 'order-service', // NestJS shows it as 'order-service-server'
      },
    },
  });
  await app.startAllMicroservices(); // start Kafka listener

  await app.listen(process.env.PORT ?? 3002); // start HTTP
}
bootstrap();
