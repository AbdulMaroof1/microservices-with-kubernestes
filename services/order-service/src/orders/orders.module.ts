import { Module } from '@nestjs/common';
import { ProductClientModule } from '../clients/product/product-client.module';
import { KafkaModule } from '../kafka/kafka.module';
import { OrdersController } from './orders.controller';
import { OrdersEventsController } from './orders-events.controller';
import { OrdersService } from './orders.service';

@Module({
  imports: [ProductClientModule, KafkaModule],
  controllers: [OrdersController, OrdersEventsController],
  providers: [OrdersService],
})
export class OrdersModule {}
