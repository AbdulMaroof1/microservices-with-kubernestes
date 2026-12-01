import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ClientsModule, Transport } from '@nestjs/microservices';

// Token used to inject the Kafka producer: @Inject(KAFKA_CLIENT)
export const KAFKA_CLIENT = 'KAFKA_CLIENT';

// Registers a Kafka *producer* client that any module can import and use to emit events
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
              clientId: 'order-service', // shows up in Kafka logs/UI
              brokers: config.getOrThrow<string>('KAFKA_BROKERS').split(','),
            },
            // We only send with this client; listening is set up separately (later step)
            producerOnlyMode: true,
          },
        }),
      },
    ]),
  ],
  exports: [ClientsModule],
})
export class KafkaModule {}
