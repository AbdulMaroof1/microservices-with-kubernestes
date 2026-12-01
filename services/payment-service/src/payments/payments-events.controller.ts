import { Controller, Logger } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';
import { TOPICS } from '../events/topics';
import type { StockReservedEvent } from '../events/stock-reserved.event';
import { PaymentsService } from './payments.service';

// Kafka listener: stock was reserved -> time to charge
@Controller()
export class PaymentsEventsController {
  private readonly logger = new Logger(PaymentsEventsController.name);

  constructor(private readonly payments: PaymentsService) {}

  @EventPattern(TOPICS.STOCK_RESERVED)
  async onStockReserved(@Payload() event: StockReservedEvent) {
    this.logger.log(`stock.reserved received: ${JSON.stringify(event)}`);
    await this.payments.processPayment(event);
  }
}
