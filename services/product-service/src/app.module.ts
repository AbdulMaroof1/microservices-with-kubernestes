import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { ProductsModule } from './products/products.module';
import { StockModule } from './stock/stock.module';

@Module({
  imports: [PrismaModule, ProductsModule, StockModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
