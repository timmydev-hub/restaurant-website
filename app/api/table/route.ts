import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/prisma/config';
import { CreateTableSchema } from '@/lib/validation';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = CreateTableSchema.parse(body);
    const table = await prisma.restaurantTable.create({ data: parsed });
    return NextResponse.json({ success: true, data: table }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const tables = await prisma.restaurantTable.findMany({
      include: { orders: true },
    });
    return NextResponse.json({ success: true, data: tables });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message },
      { status: 500 }
    );
  }
}
