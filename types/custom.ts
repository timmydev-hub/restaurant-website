import { OrderStatus } from '@/enums/order';

type ISODate = string;

export type IngredientLevel = 'VERY_LITTLE' | 'LITTLE' | 'NORMAL' | 'HIGH';

export interface BaseDish {
  id: number;
  name: string;
  imageUrl?: string;
  slug: string;
  pricePerPlate: number;
  requiresSoup: boolean;
  quantityPerPlate?: string;
  description?: string;
  available: boolean;
  createdAt: ISODate;
  updatedAt: ISODate;
}

export interface Soup {
  id: number;
  name: string;
  imageUrl?: string;
  description?: string;
  available: boolean;
  createdAt: ISODate;
  updatedAt: ISODate;
}

export interface AssortedItem {
  id: number;
  name: string;
  imageUrl?: string;
  pricePerPiece: number;
  description?: string;
  available: boolean;
  createdAt: ISODate;
  updatedAt: ISODate;
}

export interface Ingredient {
  id: number;
  name: string;
  description?: string;
  extraPrice?: number;
  available: boolean;
  createdAt: ISODate;
  updatedAt: ISODate;
}

export interface CustomOrder {
  id: number;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  customerBank?: string;
  acctNumber?: string;
  acctName?: string;
  customerNote?: string;
  totalAmount: number;
  status: OrderStatus;
  paystackRef?: string;
  paymentDate?: ISODate;
  deliveryAddress?: string;
  createdAt: ISODate;
  updatedAt: ISODate;
}

export interface CustomOrderDraft {
  base: { baseDishId: number; plates: number; soupId?: number };
  assorteds?: Array<{ assortedItemId: number; pieces: number }>;
  ingredients?: Array<{ ingredientId: number; level: IngredientLevel }>;
}

export interface CreateCustomOrderRequest {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  customerBank?: string;
  acctNumber?: string;
  acctName?: string;
  customerNote?: string;
  deliveryAddress?: string;
  base: { baseDishId: number; plates: number; soupId?: number };
  assorteds?: Array<{ assortedItemId: number; pieces: number }>;
  ingredients?: Array<{ ingredientId: number; level: IngredientLevel }>;
}

export interface CreateBaseDishRequest {
  name: string;
  pricePerPlate: number;
  requiresSoup: boolean;
  quantityPerPlate?: string;
  description?: string;
  available: boolean;
}

export interface CreateSoupRequest {
  name: string;
  description?: string;
  available: boolean;
}

export interface CreateAssortedRequest {
  name: string;
  pricePerPiece: number;
  description?: string;
  available: boolean;
}

export interface CreateIngredientRequest {
  name: string;
  description?: string;
  extraPrice?: number;
  available: boolean;
}
