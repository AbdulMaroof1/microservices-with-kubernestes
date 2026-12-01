import {
  Controller,
  Get,
  NotFoundException,
  Param,
  ParseUUIDPipe,
} from '@nestjs/common';
import { PaymentsService } from './payments.service';

// REST: check a payment's result while testing (GET /payments/order/:orderId)
@Controller('payments')
export class PaymentsController {
  constructor(private readonly payments: PaymentsService) {}

  @Get('order/:orderId')
  async findByOrder(@Param('orderId', ParseUUIDPipe) orderId: string) {
    const payment = await this.payments.findByOrder(orderId);
    if (!payment) {
      throw new NotFoundException(`No payment for order ${orderId}`);
    }
    return payment;
  }
}
