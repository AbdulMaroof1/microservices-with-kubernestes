// Kafka topic names used by Product Service
export const TOPICS = {
  ORDER_CREATED: 'order.created', // we listen -> reserve stock
  PAYMENT_FAILED: 'payment.failed', // we listen -> give stock back
  STOCK_RESERVED: 'stock.reserved', // we publish
  STOCK_FAILED: 'stock.failed', // we publish
} as const;
