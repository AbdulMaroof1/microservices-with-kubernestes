import { Module } from '@nestjs/common';
import { ProductClient } from './product.client';

// Import this module in any module that needs product data
@Module({
  providers: [ProductClient],
  exports: [ProductClient],
})
export class ProductClientModule {}
