export const TOPICS = {
  ORDER_CREATED: 'order.created', // we publish
  STOCK_FAILED: 'stock.failed', // we listen -> CANCELLED
  PAYMENT_SUCCEEDED: 'payment.succeeded', // we listen -> CONFIRMED
  PAYMENT_FAILED: 'payment.failed', // we listen -> CANCELLED
} as const;
