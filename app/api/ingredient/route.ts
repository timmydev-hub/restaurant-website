import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/prisma/config';
import { CreateIngredientSchema } from '@/lib/validation';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = CreateIngredientSchema.parse(body);
    const ingredient = await prisma.ingredient.create({ data: parsed });
    return NextResponse.json({ success: true, data: ingredient }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const ingredients = await prisma.ingredient.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json({ success: true, data: ingredients });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message },
      { status: 500 }
    );
  }
}
