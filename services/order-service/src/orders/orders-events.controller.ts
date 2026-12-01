import { Controller, Logger } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';
import { TOPICS } from '../events/topics';
import type { StockFailedEvent } from '../events/stock.events';
import type {
  PaymentFailedEvent,
  PaymentSucceededEvent,
} from '../events/payment.events';
import { OrdersService } from './orders.service';

// Kafka listener for Order Service: decides the final order status
//   stock.failed      -> CANCELLED (never reached payment)
//   payment.succeeded -> CONFIRMED
//   payment.failed    -> CANCELLED
@Controller()
export class OrdersEventsController {
  private readonly logger = new Logger(OrdersEventsController.name);

  constructor(private readonly ordersService: OrdersService) {}

  @EventPattern(TOPICS.STOCK_FAILED)
  async onStockFailed(@Payload() event: StockFailedEvent) {
    this.logger.log(
      `stock.failed received for order ${event.orderId} (${event.reason})`,
    );
    await this.ordersService.cancel(event.orderId);
  }

  @EventPattern(TOPICS.PAYMENT_SUCCEEDED)
  async onPaymentSucceeded(@Payload() event: PaymentSucceededEvent) {
    this.logger.log(`payment.succeeded received for order ${event.orderId}`);
    await this.ordersService.confirm(event.orderId);
  }

  @EventPattern(TOPICS.PAYMENT_FAILED)
  async onPaymentFailed(@Payload() event: PaymentFailedEvent) {
    this.logger.log(
      `payment.failed received for order ${event.orderId} (${event.reason})`,
    );
    await this.ordersService.cancel(event.orderId);
  }
}
