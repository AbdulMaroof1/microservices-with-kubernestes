// Our own copy of Payment Service's events (only the fields we use)

export interface PaymentSucceededEvent {
  orderId: string;
}

export interface PaymentFailedEvent {
  orderId: string;
  reason: string;
}
