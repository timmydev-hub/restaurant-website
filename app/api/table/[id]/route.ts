import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/prisma/config';
import { UpdateTableSchema } from '@/lib/validation';

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const table = await prisma.restaurantTable.findUnique({
      where: { id: params.id },
      include: { orders: true },
    });
    if (!table)
      return NextResponse.json(
        { success: false, error: 'Table not found' },
        { status: 404 }
      );
    return NextResponse.json({ success: true, data: table });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message },
      { status: 500 }
    );
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await req.json();
    const parsed = UpdateTableSchema.parse(body);
    const updated = await prisma.restaurantTable.update({
      where: { id: params.id },
      data: parsed,
    });
    return NextResponse.json({ success: true, data: updated });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await prisma.restaurantTable.delete({ where: { id: params.id } });
    return NextResponse.json({
      success: true,
      message: 'Table deleted successfully',
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message },
      { status: 500 }
    );
  }
}
