// Kafka topic names used by Payment Service
export const TOPICS = {
  STOCK_RESERVED: 'stock.reserved', // we listen
  PAYMENT_SUCCEEDED: 'payment.succeeded', // we publish
  PAYMENT_FAILED: 'payment.failed', // we publish
} as const;
