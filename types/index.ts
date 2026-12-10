export enum OrderType {
  DELIVERY = 'DELIVERY',
  COUNTER = 'COUNTER',
  TABLE_SERVICE = 'TABLE_SERVICE',
}

export enum PaymentMethod {
  PAYSTACK = 'PAYSTACK',
  CASH = 'CASH',
  TRANSFER = 'TRANSFER',
}

export enum OrderStatus {
  PENDING_PAYMENT = 'PENDING_PAYMENT',
  PAID = 'PAID',
  PREPARING = 'PREPARING',
  READY = 'READY',
  DELIVERED = 'DELIVERED',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

export enum IngredientLevel {
  VERY_LITTLE = 'VERY_LITTLE',
  LITTLE = 'LITTLE',
  NORMAL = 'NORMAL',
  HIGH = 'HIGH',
}

export enum ContactStatus {
  RESOLVED = 'RESOLVED',
  UNRESOLVED = 'UNRESOLVED',
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}
