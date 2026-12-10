import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/prisma/config';
import { OrderStatus } from '@/types';

export async function GET(
  req: NextRequest,
  { params }: { params: { status: string } }
) {
  try {
    const status = params.status as OrderStatus;
    const orders = await prisma.customOrder.findMany({
      where: { status },
      include: {
        baseItem: { include: { baseDish: true, soup: true } },
        assortedItems: { include: { assortedItems: true } },
        ingredientRows: { include: { Ingredient: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json({ success: true, data: orders });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message },
      { status: 500 }
    );
  }
}
