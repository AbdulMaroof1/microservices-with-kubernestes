import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ClientsModule, Transport } from '@nestjs/microservices';

// Token used to inject the Kafka producer: @Inject(KAFKA_CLIENT)
export const KAFKA_CLIENT = 'KAFKA_CLIENT';

// Kafka *producer* client (sending). Listening is set up in main.ts.
@Module({
  imports: [
    ClientsModule.registerAsync([
      {
        name: KAFKA_CLIENT,
        inject: [ConfigService],
        useFactory: (config: ConfigService) => ({
          transport: Transport.KAFKA,
          options: {
            client: {
              clientId: 'payment-service',
              brokers: config.getOrThrow<string>('KAFKA_BROKERS').split(','),
            },
            producerOnlyMode: true,
          },
        }),
      },
    ]),
  ],
  exports: [ClientsModule],
})
export class KafkaModule {}
