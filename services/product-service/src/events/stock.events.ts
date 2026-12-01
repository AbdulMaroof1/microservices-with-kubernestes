// Payloads we publish after handling `order.created`

// Stock was taken for this order
export interface StockReservedEvent {
  orderId: string;
  variantId: string;
  quantity: number;
  totalAmount: number; // copied from order.created: Payment Service charges this
}

// Stock could NOT be taken (not enough left, or variant doesn't exist)
export interface StockFailedEvent {
  orderId: string;
  variantId: string;
  quantity: number;
  reason: 'OUT_OF_STOCK';
}
