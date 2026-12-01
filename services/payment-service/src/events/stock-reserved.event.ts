// Our own copy of Product Service's `stock.reserved` payload.
// Only the fields we use (tolerant reader: extra fields are ignored).
export interface StockReservedEvent {
  orderId: string;
  variantId: string;
  quantity: number;
  totalAmount: number;
}
