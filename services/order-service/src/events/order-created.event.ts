// Payload of the `order.created` event (the "contract" other services read).
// Keep it small: only what listeners need to react to a new order.
export interface OrderCreatedEvent {
  orderId: string;
  variantId: string;
  quantity: number;
  totalAmount: number;
  createdAt: string; // ISO date string (JSON has no Date type)
}
