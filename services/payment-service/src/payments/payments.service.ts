import { Inject, Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ClientKafka } from '@nestjs/microservices';
import { Payment, PaymentStatus } from '@prisma/client';
import { lastValueFrom } from 'rxjs';
import { PrismaService } from '../prisma/prisma.service';
import { KAFKA_CLIENT } from '../kafka/kafka.module';
import { TOPICS } from '../events/topics';
import type { StockReservedEvent } from '../events/stock-reserved.event';
import type {
  PaymentFailedEvent,
  PaymentSucceededEvent,
} from '../events/payment.events';

// Fake payment rule (no real gateway yet): anything above this fails
const MAX_AMOUNT = 5000;

@Injectable()
export class PaymentsService implements OnModuleInit {
  private readonly logger = new Logger(PaymentsService.name);

  constructor(
    private readonly prisma: PrismaService,
    @Inject(KAFKA_CLIENT) private readonly kafka: ClientKafka,
  ) {}

  async onModuleInit() {
    await this.kafka.connect();
  }

  // Stock is held for this order -> charge it, save the result, announce it
  async processPayment(event: StockReservedEvent): Promise<void> {
    // Idempotency: Kafka may deliver the same event twice. If we already
    // charged this order, don't charge again; just re-announce the result.
    let payment = await this.prisma.payment.findUnique({
      where: { orderId: event.orderId },
    });

    if (!payment) {
      const ok = event.totalAmount <= MAX_AMOUNT;
      payment = await this.prisma.payment.create({
        data: {
          orderId: event.orderId,
          amount: event.totalAmount,
          status: ok ? PaymentStatus.SUCCEEDED : PaymentStatus.FAILED,
          failureReason: ok ? null : `Amount above ${MAX_AMOUNT}`,
        },
      });
    }

    await this.publishResult(payment, event);
    this.logger.log(`Order ${payment.orderId}: payment ${payment.status}`);
  }

  private async publishResult(payment: Payment, event: StockReservedEvent) {
    if (payment.status === PaymentStatus.SUCCEEDED) {
      const out: PaymentSucceededEvent = {
        orderId: payment.orderId,
        paymentId: payment.id,
        amount: payment.amount,
      };
      await this.publish(TOPICS.PAYMENT_SUCCEEDED, payment.orderId, out);
    } else {
      const out: PaymentFailedEvent = {
        orderId: payment.orderId,
        paymentId: payment.id,
        amount: payment.amount,
        variantId: event.variantId,
        quantity: event.quantity,
        reason: payment.failureReason ?? 'UNKNOWN',
      };
      await this.publish(TOPICS.PAYMENT_FAILED, payment.orderId, out);
    }
  }

  // key = orderId, so all events of one order stay in sequence
  private async publish(topic: string, key: string, value: object) {
    console.log('Maroof at payment service');
    console.log(topic, key, value);
    await lastValueFrom(this.kafka.emit(topic, { key, value }));
  }

  // For the REST endpoint: look up a payment by order
  findByOrder(orderId: string) {
    return this.prisma.payment.findUnique({ where: { orderId } });
  }
}
