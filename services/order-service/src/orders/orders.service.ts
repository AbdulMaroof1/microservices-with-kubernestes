import {
  Inject,
  Injectable,
  Logger,
  NotFoundException,
  OnModuleInit,
} from '@nestjs/common';
import { ClientKafka } from '@nestjs/microservices';
import { OrderStatus } from '@prisma/client';
import { lastValueFrom } from 'rxjs';
import { PrismaService } from '../prisma/prisma.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { ProductClient } from '../clients/product/product.client';
import { KAFKA_CLIENT } from '../kafka/kafka.module';
import { TOPICS } from '../events/topics';
import { OrderCreatedEvent } from '../events/order-created.event';

@Injectable()
export class OrdersService implements OnModuleInit {
  private readonly logger = new Logger(OrdersService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly productClient: ProductClient,
    @Inject(KAFKA_CLIENT) private readonly kafka: ClientKafka,
  ) {}

  // Connect the producer when the app starts (fails fast if Kafka is down)
  async onModuleInit() {
    await this.kafka.connect();
  }

  async create(dto: CreateOrderDto) {
    // 1. Ask Product Service for the current price (REST)
    // Stock is NOT checked here: Product Service will decide via Kafka
    const variant = await this.productClient.getVariant(dto.variantId);

    // 2. Save the order in our own DB (status defaults to PENDING)
    const order = await this.prisma.order.create({
      data: {
        variantId: dto.variantId,
        // snapshot: copied from Product Service at order time
        productName: variant.productName,
        variantName: variant.name,
        sku: variant.sku,
        quantity: dto.quantity,
        unitPrice: variant.price,
        totalAmount: variant.price * dto.quantity,
      },
    });

    // 3. Tell everyone "an order was created" (fire-and-forget event)
    const event: OrderCreatedEvent = {
      orderId: order.id,
      variantId: order.variantId,
      quantity: order.quantity,
      totalAmount: order.totalAmount,
      createdAt: order.createdAt.toISOString(),
    };
    // key = orderId: all events of one order go to the same partition (kept in order)
    // lastValueFrom: wait until Kafka confirms it stored the message
    await lastValueFrom(
      this.kafka.emit(TOPICS.ORDER_CREATED, { key: order.id, value: event }),
    );

    return order;
  }

  // payment.succeeded -> CONFIRMED
  confirm(orderId: string) {
    return this.moveFromPending(orderId, OrderStatus.CONFIRMED);
  }

  // stock.failed or payment.failed -> CANCELLED
  cancel(orderId: string) {
    return this.moveFromPending(orderId, OrderStatus.CANCELLED);
  }

  // Only a PENDING order can change. If the same event arrives twice
  // (Kafka can redeliver), the second update matches 0 rows and does nothing.
  private async moveFromPending(orderId: string, status: OrderStatus) {
    const result = await this.prisma.order.updateMany({
      where: { id: orderId, status: OrderStatus.PENDING },
      data: { status },
    });
    this.logger.log(
      result.count === 1
        ? `Order ${orderId} -> ${status}`
        : `Order ${orderId} not PENDING (or missing), ignored`,
    );
  }

  findAll() {
    return this.prisma.order.findMany({ orderBy: { createdAt: 'desc' } });
  }

  async findOne(id: string) {
    const order = await this.prisma.order.findUnique({ where: { id } });
    if (!order) throw new NotFoundException(`Order ${id} not found`);
    return order;
  }
}
