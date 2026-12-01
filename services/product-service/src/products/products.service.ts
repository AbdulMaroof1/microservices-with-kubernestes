import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProductDto } from './dto/create-product.dto';
import {
  ProductResponseDto,
  VariantDetailResponseDto,
  VariantResponseDto,
} from './dto/product-response.dto';

@Injectable()
export class ProductsService {
  constructor(private readonly prisma: PrismaService) {}

  // Duplicate SKU -> Prisma P2002 -> PrismaExceptionFilter returns 409
  async create(dto: CreateProductDto): Promise<ProductResponseDto> {
    const product = await this.prisma.product.create({
      data: {
        name: dto.name,
        description: dto.description,
        variants: { create: dto.variants },
      },
      include: { variants: true },
    });
    return ProductResponseDto.from(product);
  }

  async findAll(): Promise<ProductResponseDto[]> {
    const products = await this.prisma.product.findMany({
      include: { variants: true },
      orderBy: { createdAt: 'desc' },
    });
    return products.map((p) => ProductResponseDto.from(p));
  }

  async findOne(id: string): Promise<ProductResponseDto> {
    const product = await this.prisma.product.findUnique({
      where: { id },
      include: { variants: true },
    });
    if (!product) throw new NotFoundException(`Product ${id} not found`);
    return ProductResponseDto.from(product);
  }

  async findVariant(variantId: string): Promise<VariantDetailResponseDto> {
    const variant = await this.prisma.productVariant.findUnique({
      where: { id: variantId },
      include: { product: { select: { name: true } } },
    });
    if (!variant) throw new NotFoundException(`Variant ${variantId} not found`);
    return VariantDetailResponseDto.fromWithProduct(variant);
  }

  // Missing variant -> Prisma P2025 -> PrismaExceptionFilter returns 404
  async updateStock(
    variantId: string,
    stock: number,
  ): Promise<VariantResponseDto> {
    const variant = await this.prisma.productVariant.update({
      where: { id: variantId },
      data: { stock },
    });
    return VariantResponseDto.from(variant);
  }

  async remove(id: string): Promise<void> {
    await this.prisma.product.delete({ where: { id } });
  }
}
