import { NextResponse } from 'next/server';
import { prisma } from '@/prisma/config';

export async function GET() {
  try {
    const ingredients = await prisma.ingredient.findMany({
      where: { available: true },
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
