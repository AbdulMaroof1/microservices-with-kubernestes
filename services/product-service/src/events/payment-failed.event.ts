// Our own copy of Payment Service's `payment.failed` payload (only what we use).
// We look up variant + quantity in our own StockReservation row, not the event.
export interface PaymentFailedEvent {
  orderId: string;
  reason: string;
}
