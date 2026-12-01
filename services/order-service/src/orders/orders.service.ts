import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { ProductClient } from '../clients/product/product.client';

@Injectable()
export class OrdersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly productClient: ProductClient,
  ) {}

  async create(dto: CreateOrderDto) {
    // Ask Product Service for the current price (REST)
    // Stock is NOT checked here: Product Service will decide via Kafka later
    const variant = await this.productClient.getVariant(dto.variantId);

    return this.prisma.order.create({
      data: {
        variantId: dto.variantId,
        quantity: dto.quantity,
        unitPrice: variant.price,
        totalAmount: variant.price * dto.quantity,
        // status defaults to PENDING
      },
    });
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
