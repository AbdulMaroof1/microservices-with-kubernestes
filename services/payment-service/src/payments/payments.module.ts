import { Module } from '@nestjs/common';
import { KafkaModule } from '../kafka/kafka.module';
import { PaymentsController } from './payments.controller';
import { PaymentsEventsController } from './payments-events.controller';
import { PaymentsService } from './payments.service';

@Module({
  imports: [KafkaModule],
  controllers: [PaymentsController, PaymentsEventsController],
  providers: [PaymentsService],
})
export class PaymentsModule {}
