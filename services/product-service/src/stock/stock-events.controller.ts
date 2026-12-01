import { Controller, Logger } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';
import { TOPICS } from '../events/topics';
import type { OrderCreatedEvent } from '../events/order-created.event';
import type { PaymentFailedEvent } from '../events/payment-failed.event';
import { StockService } from './stock.service';

// Kafka "controller": like @Post() for HTTP, but triggered by messages on a topic.
// Kept thin: receive the message, hand it to the service.
@Controller()
export class StockEventsController {
  private readonly logger = new Logger(StockEventsController.name);

  constructor(private readonly stock: StockService) {}

  // New order -> try to reserve stock
  @EventPattern(TOPICS.ORDER_CREATED)
  async onOrderCreated(@Payload() event: OrderCreatedEvent) {
    this.logger.log(`order.created received: ${JSON.stringify(event)}`);
    await this.stock.reserveForOrder(event);
  }

  // Payment failed -> give the reserved stock back
  @EventPattern(TOPICS.PAYMENT_FAILED)
  async onPaymentFailed(@Payload() event: PaymentFailedEvent) {
    this.logger.log(
      `payment.failed received for order ${event.orderId} (${event.reason})`,
    );
    await this.stock.releaseForOrder(event.orderId);
  }
}
