import { NextResponse } from 'next/server';
import { prisma } from '@/prisma/config';

export async function GET() {
  try {
    const soups = await prisma.soup.findMany({
      where: { available: true },
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json({ success: true, data: soups });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message },
      { status: 500 }
    );
  }
}
