import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Kafka consumer: listens to topics (@EventPattern handlers)
  const config = app.get(ConfigService);
  app.connectMicroservice<MicroserviceOptions>({
    transport: Transport.KAFKA,
    options: {
      client: {
        clientId: 'payment-service',
        brokers: config.getOrThrow<string>('KAFKA_BROKERS').split(','),
      },
      consumer: {
        groupId: 'payment-service', // NestJS shows it as 'payment-service-server'
      },
    },
  });
  await app.startAllMicroservices(); // start Kafka listener

  await app.listen(process.env.PORT ?? 3003); // start HTTP
}
bootstrap();
