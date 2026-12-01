// Our own copy of Product Service's stock event.
// Only the fields we use (tolerant reader: extra fields are ignored).
// (stock.reserved is no longer ours to handle: Payment Service takes it from there)

export interface StockFailedEvent {
  orderId: string;
  reason: string;
}
