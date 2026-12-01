import { Inject, Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ClientKafka } from '@nestjs/microservices';
import { ReservationStatus } from '@prisma/client';
import { lastValueFrom } from 'rxjs';
import { PrismaService } from '../prisma/prisma.service';
import { KAFKA_CLIENT } from '../kafka/kafka.module';
import { TOPICS } from '../events/topics';
import type { OrderCreatedEvent } from '../events/order-created.event';
import type {
  StockFailedEvent,
  StockReservedEvent,
} from '../events/stock.events';

@Injectable()
export class StockService implements OnModuleInit {
  private readonly logger = new Logger(StockService.name);

  constructor(
    private readonly prisma: PrismaService,
    @Inject(KAFKA_CLIENT) private readonly kafka: ClientKafka,
  ) {}

  async onModuleInit() {
    await this.kafka.connect();
  }

  // Handle a new order: try to reserve stock, then announce the result
  async reserveForOrder(event: OrderCreatedEvent): Promise<void> {
    const reserved = await this.reserve(
      event.orderId,
      event.variantId,
      event.quantity,
    );
    console.log('Maroof testing logs');
    console.log(event, reserved);
    if (reserved) {
      const out: StockReservedEvent = {
        orderId: event.orderId,
        variantId: event.variantId,
        quantity: event.quantity,
        totalAmount: event.totalAmount,
      };
      await this.publish(TOPICS.STOCK_RESERVED, event.orderId, out);
    } else {
      const out: StockFailedEvent = {
        orderId: event.orderId,
        variantId: event.variantId,
        quantity: event.quantity,
        reason: 'OUT_OF_STOCK',
      };
      await this.publish(TOPICS.STOCK_FAILED, event.orderId, out);
    }

    this.logger.log(
      `Order ${event.orderId}: ${reserved ? TOPICS.STOCK_RESERVED : TOPICS.STOCK_FAILED} published`,
    );
  }

  // payment.failed -> give the stock back (compensation).
  // Only a RESERVED row can be released, so a duplicate event does nothing.
  async releaseForOrder(orderId: string): Promise<void> {
    const released = await this.prisma.$transaction(async (tx) => {
      const reservation = await tx.stockReservation.findUnique({
        where: { orderId },
      });
      if (!reservation || reservation.status !== ReservationStatus.RESERVED) {
        return false;
      }
      await tx.stockReservation.update({
        where: { orderId },
        data: { status: ReservationStatus.RELEASED },
      });
      await tx.productVariant.update({
        where: { id: reservation.variantId },
        data: { stock: { increment: reservation.quantity } },
      });
      return true;
    });

    this.logger.log(
      released
        ? `Order ${orderId}: stock RELEASED`
        : `Order ${orderId}: nothing to release, ignored`,
    );
  }

  // Reduce stock only if enough is left, and record the reservation.
  // Both happen in one transaction: either both are saved or neither.
  private async reserve(
    orderId: string,
    variantId: string,
    quantity: number,
  ): Promise<boolean> {
    return this.prisma.$transaction(async (tx) => {
      // Duplicate order.created: already reserved, don't take stock twice
      const existing = await tx.stockReservation.findUnique({
        where: { orderId },
      });
      if (existing) return existing.status === ReservationStatus.RESERVED;

      // Atomic UPDATE ... WHERE stock >= qty: two orders at the same time
      // can't both take the last items
      const result = await tx.productVariant.updateMany({
        where: { id: variantId, stock: { gte: quantity } },
        data: { stock: { decrement: quantity } },
      });
      if (result.count === 0) return false; // variant missing or not enough stock

      await tx.stockReservation.create({
        data: { orderId, variantId, quantity },
      });
      return true;
    });
  }

  // key = orderId, same as order.created, so one order's events stay in sequence
  private async publish(topic: string, key: string, value: object) {
    await lastValueFrom(this.kafka.emit(topic, { key, value }));
  }
}
