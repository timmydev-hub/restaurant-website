import { z } from 'zod';

export const CreateAdminSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(6),
  role: z.enum(['admin', 'superadmin']).optional(),
  setupSecret: z.string().optional(),
});

export const UpdateAdminSchema = CreateAdminSchema.partial();

export const CreateCategorySchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
});

export const UpdateCategorySchema = CreateCategorySchema.partial();

export const CreateProductSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  price: z.number().min(0),
  categoryId: z.string().uuid(),
});

export const UpdateProductSchema = CreateProductSchema.partial();

export const CreateContactSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  message: z.string().min(1),
});

export const CreateTableSchema = z.object({
  tableName: z.string().min(1),
  capacity: z.number().int().min(1),
});

export const UpdateTableSchema = CreateTableSchema.partial();

export const CreateOrderSchema = z.object({
  customerName: z.string().min(1),
  customerEmail: z.string().email(),
  customerPhone: z.string().min(1),
  customerBank: z.string().optional(),
  acctName: z.string().optional(),
  acctNumber: z.string().optional(),
  orderType: z.enum(['DELIVERY', 'COUNTER', 'TABLE_SERVICE']),
  paymentMethod: z.enum(['PAYSTACK', 'CASH', 'TRANSFER']),
  totalAmount: z.number().min(0),
  deliveryAddress: z.string().optional(),
  tableId: z.string().optional(),
  orderItems: z.array(
    z.object({
      productId: z.string(),
      quantity: z.number().int().min(1),
      price: z.number().min(0),
    })
  ),
});

export const UpdateOrderSchema = z.object({
  status: z.enum([
    'PENDING_PAYMENT',
    'PAID',
    'PREPARING',
    'READY',
    'DELIVERED',
    'COMPLETED',
    'CANCELLED',
  ]),
  paystackRef: z.string().optional(),
});

export const CreateBaseDishSchema = z.object({
  name: z.string().min(1),
  pricePerPlate: z.number().min(0),
  requiresSoup: z.boolean().optional(),
  quantityPerPlate: z.string().optional(),
  description: z.string().optional(),
  available: z.boolean().optional(),
});

export const UpdateBaseDishSchema = CreateBaseDishSchema.partial();

export const CreateSoupSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  available: z.boolean().optional(),
});

export const UpdateSoupSchema = CreateSoupSchema.partial();

export const CreateAssortedSchema = z.object({
  name: z.string().min(1),
  pricePerPiece: z.number().min(0),
  description: z.string().optional(),
  available: z.boolean().optional(),
});

export const UpdateAssortedSchema = CreateAssortedSchema.partial();

export const CreateIngredientSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  extraPrice: z.number().min(0).optional(),
  available: z.boolean().optional(),
});

export const UpdateIngredientSchema = CreateIngredientSchema.partial();

export const BaseSelectionSchema = z.object({
  baseDishId: z.number().int(),
  plates: z.number().int().min(1),
  soupId: z.number().int().optional(),
});

export const AssortedSelectionSchema = z.object({
  assortedItemId: z.number().int(),
  pieces: z.number().int().min(1),
});

export const IngredientSelectionSchema = z.object({
  ingredientId: z.number().int(),
  level: z.enum(['VERY_LITTLE', 'LITTLE', 'NORMAL', 'HIGH']),
});

export const CreateCustomOrderSchema = z.object({
  customerName: z.string().min(1),
  customerEmail: z.string().email(),
  customerPhone: z.string().min(1),
  customerBank: z.string().optional(),
  acctNumber: z.string().optional(),
  acctName: z.string().optional(),
  customerNote: z.string().optional(),
  deliveryAddress: z.string().optional(),
  base: BaseSelectionSchema,
  assorteds: z.array(AssortedSelectionSchema).optional(),
  ingredients: z.array(IngredientSelectionSchema).optional(),
});
