import { Module } from '@nestjs/common';
import { KafkaModule } from '../kafka/kafka.module';
import { StockEventsController } from './stock-events.controller';
import { StockService } from './stock.service';

@Module({
  imports: [KafkaModule],
  controllers: [StockEventsController],
  providers: [StockService],
})
export class StockModule {}
