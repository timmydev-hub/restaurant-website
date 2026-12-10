import { NextResponse } from 'next/server';
import { prisma } from '@/prisma/config';

export async function GET() {
  try {
    const dishes = await prisma.baseDish.findMany({
      where: { requiresSoup: true },
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json({ success: true, data: dishes });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message },
      { status: 500 }
    );
  }
}
