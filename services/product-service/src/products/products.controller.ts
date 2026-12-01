import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
} from '@nestjs/common';
import {
  ApiConflictResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiTags,
} from '@nestjs/swagger';
import { CreateProductDto } from './dto/create-product.dto';
import {
  ProductResponseDto,
  VariantDetailResponseDto,
  VariantResponseDto,
} from './dto/product-response.dto';
import { UpdateStockDto } from './dto/update-stock.dto';
import { ProductsService } from './products.service';

// Public REST API of Product Service: any service can call it.
// Versioned: routes are served under /v1/...
@ApiTags('products')
@Controller({ path: 'products', version: '1' })
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Post()
  @ApiConflictResponse({ description: 'SKU already exists' })
  create(@Body() dto: CreateProductDto): Promise<ProductResponseDto> {
    return this.productsService.create(dto);
  }

  @Get()
  findAll(): Promise<ProductResponseDto[]> {
    return this.productsService.findAll();
  }

  @Get(':id')
  @ApiNotFoundResponse({ description: 'Product not found' })
  findOne(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<ProductResponseDto> {
    return this.productsService.findOne(id);
  }

  @Get('variants/:variantId')
  @ApiNotFoundResponse({ description: 'Variant not found' })
  findVariant(
    @Param('variantId', ParseUUIDPipe) variantId: string,
  ): Promise<VariantDetailResponseDto> {
    return this.productsService.findVariant(variantId);
  }

  @Patch('variants/:variantId/stock')
  @ApiNotFoundResponse({ description: 'Variant not found' })
  updateStock(
    @Param('variantId', ParseUUIDPipe) variantId: string,
    @Body() dto: UpdateStockDto,
  ): Promise<VariantResponseDto> {
    return this.productsService.updateStock(variantId, dto.stock);
  }

  @Delete(':id')
  @HttpCode(204)
  @ApiNoContentResponse({ description: 'Product deleted' })
  @ApiNotFoundResponse({ description: 'Product not found' })
  remove(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    return this.productsService.remove(id);
  }
}
