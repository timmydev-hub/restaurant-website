-- CreateEnum
CREATE TYPE "IngredientLevel" AS ENUM ('VERY_LITTLE', 'LITTLE', 'NORMAL', 'HIGH');

-- CreateTable
CREATE TABLE "BaseDish" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "imageUrl" TEXT,
    "slug" TEXT NOT NULL,
    "pricePerPlate" DECIMAL(10,2) NOT NULL,
    "requiresSoup" BOOLEAN NOT NULL DEFAULT false,
    "quantityPerPlate" TEXT,
    "description" TEXT,
    "available" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "BaseDish_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Soup" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "imageUrl" TEXT,
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "available" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "Soup_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AssortedItem" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "imageUrl" TEXT,
    "pricePerPiece" DECIMAL(10,2) NOT NULL,
    "description" TEXT,
    "available" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AssortedItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Ingredient" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "extraPrice" DECIMAL(10,2),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "available" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "Ingredient_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CustomOrder" (
    "id" SERIAL NOT NULL,
    "customerName" TEXT NOT NULL,
    "customerEmail" TEXT NOT NULL,
    "customerPhone" TEXT NOT NULL,
    "customerBank" TEXT,
    "acctNumber" TEXT,
    "acctName" TEXT,
    "customerNote" TEXT,
    "totalAmount" DECIMAL(10,2) NOT NULL,
    "status" "OrderStatus" NOT NULL DEFAULT 'PENDING_PAYMENT',
    "paystackRef" TEXT,
    "paymentDate" TIMESTAMP(3),
    "deliveryAddress" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CustomOrder_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CustomBaseItem" (
    "id" SERIAL NOT NULL,
    "customOrderId" INTEGER NOT NULL,
    "baseDishId" INTEGER NOT NULL,
    "plates" INTEGER NOT NULL,
    "basePrice" DECIMAL(10,2) NOT NULL,
    "soupId" INTEGER,
    "soupPrice" DECIMAL(10,2),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CustomBaseItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CustomAssorted" (
    "id" SERIAL NOT NULL,
    "customOrderId" INTEGER NOT NULL,
    "assortedItemId" INTEGER NOT NULL,
    "pieces" INTEGER NOT NULL,
    "pricePerPiece" DECIMAL(10,2) NOT NULL,

    CONSTRAINT "CustomAssorted_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CustomIngredientRow" (
    "id" SERIAL NOT NULL,
    "customOrderId" INTEGER NOT NULL,
    "ingredientId" INTEGER NOT NULL,
    "level" "IngredientLevel" NOT NULL,
    "extraPrice" DECIMAL(10,2),

    CONSTRAINT "CustomIngredientRow_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "BaseDish_slug_key" ON "BaseDish"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "CustomOrder_paystackRef_key" ON "CustomOrder"("paystackRef");

-- CreateIndex
CREATE UNIQUE INDEX "CustomBaseItem_customOrderId_key" ON "CustomBaseItem"("customOrderId");

-- AddForeignKey
ALTER TABLE "CustomBaseItem" ADD CONSTRAINT "CustomBaseItem_customOrderId_fkey" FOREIGN KEY ("customOrderId") REFERENCES "CustomOrder"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CustomBaseItem" ADD CONSTRAINT "CustomBaseItem_baseDishId_fkey" FOREIGN KEY ("baseDishId") REFERENCES "BaseDish"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CustomBaseItem" ADD CONSTRAINT "CustomBaseItem_soupId_fkey" FOREIGN KEY ("soupId") REFERENCES "Soup"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CustomAssorted" ADD CONSTRAINT "CustomAssorted_customOrderId_fkey" FOREIGN KEY ("customOrderId") REFERENCES "CustomOrder"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CustomAssorted" ADD CONSTRAINT "CustomAssorted_assortedItemId_fkey" FOREIGN KEY ("assortedItemId") REFERENCES "AssortedItem"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CustomIngredientRow" ADD CONSTRAINT "CustomIngredientRow_customOrderId_fkey" FOREIGN KEY ("customOrderId") REFERENCES "CustomOrder"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CustomIngredientRow" ADD CONSTRAINT "CustomIngredientRow_ingredientId_fkey" FOREIGN KEY ("ingredientId") REFERENCES "Ingredient"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
