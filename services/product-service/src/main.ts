import { ValidationPipe, VersioningType } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { PrismaExceptionFilter } from './common/filters/prisma-exception.filter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // URI versioning: /v1/products now, /v2/products later without breaking v1 callers
  app.enableVersioning({ type: VersioningType.URI });

  // Validate every request body against its DTO
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // strip unknown fields
      forbidNonWhitelisted: true, // reject requests with unknown fields
      transform: true, // convert payloads into DTO class instances
    }),
  );

  // Map Prisma errors (P2002, P2025) to HTTP responses
  app.useGlobalFilters(new PrismaExceptionFilter());

  // OpenAPI contract: UI at /docs, raw JSON at /docs-json
  const swaggerConfig = new DocumentBuilder()
    .setTitle('Product Service')
    .setDescription('Products, variants and stock')
    .setVersion('1.0')
    .build();
  SwaggerModule.setup(
    'docs',
    app,
    SwaggerModule.createDocument(app, swaggerConfig),
  );

  // Kafka consumer: same app also listens to topics (@EventPattern handlers)
  app.connectMicroservice<MicroserviceOptions>({
    transport: Transport.KAFKA,
    options: {
      client: {
        clientId: 'product-service',
        brokers: (process.env.KAFKA_BROKERS ?? 'localhost:9092').split(','),
      },
      consumer: {
        groupId: 'product-service', // all copies of this service share one group
      },
    },
  });
  await app.startAllMicroservices(); // start Kafka listener

  await app.listen(process.env.PORT ?? 3001); // start HTTP
}
bootstrap();
