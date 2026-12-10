import { OrderType, PaymentMethod, OrderStatus } from '@/enums/order';

type ID = string;
type ISODate = string;

export interface Admin {
  id: ID;
  name: string;
  email: string;
  role: string;
  isVerified?: boolean;
  createdAt: ISODate;
  updatedAt: ISODate;
}

export interface Category {
  id: ID;
  name: string;
  description?: string;
  products?: Product[];
  createdAt: ISODate;
  updatedAt: ISODate;
}

export interface Product {
  id: ID;
  name: string;
  description?: string;
  price: number;
  imageUrl?: string;
  categoryId: ID;
  category?: Category;
  createdAt: ISODate;
  updatedAt: ISODate;
}

export interface RestaurantTable {
  id: ID;
  tableName: string;
  capacity: number;
  status: 'AVAILABLE' | 'OCCUPIED' | 'RESERVED';
  createdAt: ISODate;
  updatedAt: ISODate;
}

export interface OrderItem {
  id: ID;
  orderId: ID;
  productId: ID;
  quantity: number;
  price: number;
  product?: Product;
}

export interface Order {
  id: ID;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  customerBank?: string;
  acctName?: string;
  acctNumber?: string;
  orderType: OrderType;
  paymentMethod: PaymentMethod;
  status: OrderStatus;
  totalAmount: number;
  paystackRef?: string;
  paymentDate?: ISODate;
  createdAt: ISODate;
  updatedAt: ISODate;
  tableId?: ID;
  table?: RestaurantTable | null;
  orderItems: OrderItem[];
  deliveryAddress?: string;
}

export interface ContactResponse {
  id: ID;
  contactId: ID;
  message: string;
  adminName: string;
  createdAt: ISODate;
}

export interface Contact {
  id: ID;
  name: string;
  email: string;
  message: string;
  status: 'RESOLVED' | 'UNRESOLVED';
  createdAt: ISODate;
  responses?: ContactResponse[];
}

export interface PaginatedResponse<T> {
  data: T[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface CartItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  imageUrl?: string;
}

export interface AuthData {
  token: string;
  admin: Admin;
}

export interface CreateOrderRequest {
  customerName: string;
  customerEmail?: string;
  customerPhone: string;
  customerBank?: string;
  acctName?: string;
  acctNumber?: string;
  orderType: OrderType;
  paymentMethod: PaymentMethod;
  totalAmount: number;
  tableId?: string;
  deliveryAddress?: string;
  orderItems: { productId: string; quantity: number; price: number }[];
}

export interface CreateOrderResponse {
  message: string;
  order: Order;
  paymentUrl?: string;
}
