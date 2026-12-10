import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/prisma/config';
import { UpdateAssortedSchema } from '@/lib/validation';
import { uploadImage, deleteImage, parseFormDataFile } from '@/lib/cloud';

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const item = await prisma.assortedItem.findUnique({
      where: { id: Number(params.id) },
    });
    if (!item)
      return NextResponse.json(
        { success: false, error: 'Assorted item not found' },
        { status: 404 }
      );
    return NextResponse.json({ success: true, data: item });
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
    const contentType = req.headers.get('content-type') || '';
    let updateData: any = {};

    if (contentType.includes('multipart/form-data')) {
      const formData = await req.formData();
      const name = formData.get('name') as string | null;
      const description = formData.get('description') as string | null;
      const priceRaw = formData.get('pricePerPiece');
      const availableRaw = formData.get('available');

      if (name) updateData.name = name;
      if (description !== null) updateData.description = description;
      if (priceRaw) updateData.pricePerPiece = Number(priceRaw);
      if (availableRaw !== null) updateData.available = availableRaw === 'true';
    } else {
      const body = await req.json();
      updateData = UpdateAssortedSchema.parse(body);
    }

    const updated = await prisma.assortedItem.update({
      where: { id: Number(params.id) },
      data: updateData,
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
    const item = await prisma.assortedItem.findUnique({
      where: { id: Number(params.id) },
    });
    if (!item)
      return NextResponse.json(
        { success: false, error: 'Assorted item not found' },
        { status: 404 }
      );
    if (item.imageUrl) await deleteImage(item.imageUrl);
    await prisma.assortedItem.delete({ where: { id: Number(params.id) } });
    return NextResponse.json({
      success: true,
      message: 'Assorted item deleted successfully',
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message },
      { status: 500 }
    );
  }
}
