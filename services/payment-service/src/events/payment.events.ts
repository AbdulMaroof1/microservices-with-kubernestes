// Payloads we publish after trying to charge an order.
// variantId + quantity are included so Product Service can give stock back on failure.

export interface PaymentSucceededEvent {
  orderId: string;
  paymentId: string;
  amount: number;
}

export interface PaymentFailedEvent {
  orderId: string;
  paymentId: string;
  amount: number;
  variantId: string;
  quantity: number;
  reason: string;
}
