// Our own copy of Order Service's `order.created` payload.
// Only the fields we use (tolerant reader: extra fields are ignored).
export interface OrderCreatedEvent {
  orderId: string;
  variantId: string;
  quantity: number;
  totalAmount: number; // passed on in stock.reserved so Payment Service knows what to charge
}
