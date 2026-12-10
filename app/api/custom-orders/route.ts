import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/prisma/config';
import { CreateCustomOrderSchema } from '@/lib/validation';
import { OrderStatus } from '@/types';
import { v4 as uuidv4 } from 'uuid';
import { sendHtmlEmail } from '@/lib/mailer';

function ingredientLevelMultiplier(level: string): number {
  switch (level) {
    case 'VERY_LITTLE': return 0.25;
    case 'LITTLE': return 0.5;
    case 'NORMAL': return 1;
    case 'HIGH': return 1.5;
    default: return 1;
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = CreateCustomOrderSchema.parse(body);

    const { base, assorteds, ingredients, ...orderData } = parsed;

    if (!base || !base.baseDishId || !base.plates || base.plates < 1) {
      return NextResponse.json(
        { success: false, error: 'Base dish and plates (>=1) are required.' },
        { status: 400 }
      );
    }

    const baseDish = await prisma.baseDish.findUnique({ where: { id: base.baseDishId } });
    if (!baseDish) return NextResponse.json({ success: false, error: 'BaseDish not found' }, { status: 404 });

    if (baseDish.requiresSoup && !base.soupId) {
      return NextResponse.json(
        { success: false, error: `The selected base dish (${baseDish.name}) requires a soup selection.` },
        { status: 400 }
      );
    }

    const basePricePerPlate = Number(baseDish.pricePerPlate ?? 0);
    const baseTotal = basePricePerPlate * Number(base.plates);

    let soupPriceCaptured = 0;
    if (base.soupId) {
      const soup = await prisma.soup.findUnique({ where: { id: base.soupId } });
      if (!soup) return NextResponse.json({ success: false, error: 'Soup not found' }, { status: 404 });
      soupPriceCaptured = 0;
    }

    let assortedTotal = 0;
    const assortedRowsForCreate: any[] = [];
    if (Array.isArray(assorteds) && assorteds.length) {
      for (const a of assorteds) {
        const item = await prisma.assortedItem.findUnique({ where: { id: a.assortedItemId } });
        if (!item) return NextResponse.json({ success: false, error: `AssortedItem id ${a.assortedItemId} not found` }, { status: 404 });
        const pricePerPiece = Number(item.pricePerPiece ?? 0);
        const rowSubtotal = pricePerPiece * Number(a.pieces ?? 1);
        assortedTotal += rowSubtotal;
        assortedRowsForCreate.push({
          assortedItemId: a.assortedItemId,
          pieces: a.pieces,
          pricePerPiece,
        });
      }
    }

    let ingredientTotal = 0;
    const ingredientRowsForCreate: any[] = [];
    if (Array.isArray(ingredients) && ingredients.length) {
      for (const ing of ingredients) {
        const ingredient = await prisma.ingredient.findUnique({ where: { id: ing.ingredientId } });
        if (!ingredient) return NextResponse.json({ success: false, error: `Ingredient id ${ing.ingredientId} not found` }, { status: 404 });
        const baseExtra = Number(ingredient.extraPrice ?? 0);
        const multiplier = ingredientLevelMultiplier(ing.level);
        const capturedExtra = +(baseExtra * multiplier).toFixed(2);
        ingredientTotal += capturedExtra;
        ingredientRowsForCreate.push({
          ingredientId: ing.ingredientId,
          level: ing.level,
          extraPrice: capturedExtra,
        });
      }
    }

    const totalAmount = +(baseTotal + soupPriceCaptured + assortedTotal + ingredientTotal).toFixed(2);

    const created = await prisma.customOrder.create({
      data: {
        ...orderData,
        paystackRef: uuidv4(),
        totalAmount,
        baseItem: {
          create: {
            baseDishId: base.baseDishId,
            plates: base.plates,
            basePrice: basePricePerPlate,
            soupId: base.soupId ?? null,
            soupPrice: soupPriceCaptured || null,
          },
        },
        ...(assortedRowsForCreate.length
          ? { assortedItems: { create: assortedRowsForCreate } }
          : {}),
        ...(ingredientRowsForCreate.length
          ? { ingredientRows: { create: ingredientRowsForCreate } }
          : {}),
      },
      include: {
        baseItem: { include: { baseDish: true, soup: true } },
        assortedItems: { include: { assortedItems: true } },
        ingredientRows: { include: { Ingredient: true } },
      },
    });

    if (created.customerEmail) {
      try {
        await sendHtmlEmail(
          created.customerEmail,
          'Custom Order Confirmation',
          'custom-order-confirmation',
          {
            customerName: created.customerName,
            orderId: created.id,
            status: created.status,
            total: Number(created.totalAmount),
          }
        );
      } catch (e) { console.error('Email send failed:', e); }
    }

    return NextResponse.json({ success: true, data: created }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function GET() {
  try {
    const orders = await prisma.customOrder.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        baseItem: { include: { baseDish: true, soup: true } },
        assortedItems: { include: { assortedItems: true } },
        ingredientRows: { include: { Ingredient: true } },
      },
    });
    return NextResponse.json({ success: true, data: orders });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
