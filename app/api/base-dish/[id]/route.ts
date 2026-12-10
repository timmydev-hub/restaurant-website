import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/prisma/config';
import { UpdateBaseDishSchema } from '@/lib/validation';
import { uploadImage, deleteImage, parseFormDataFile } from '@/lib/cloud';
import { slugify } from '@/lib/utils';

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const dish = await prisma.baseDish.findUnique({
      where: { id: Number(params.id) },
    });
    if (!dish)
      return NextResponse.json(
        { success: false, error: 'Base dish not found' },
        { status: 404 }
      );
    return NextResponse.json({ success: true, data: dish });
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
      const priceRaw = formData.get('pricePerPlate');
      const requiresSoupRaw = formData.get('requiresSoup');
      const quantityPerPlate = formData.get('quantityPerPlate') as string | null;
      const description = formData.get('description') as string | null;
      const availableRaw = formData.get('available');

      if (name) updateData.name = name;
      if (priceRaw) updateData.pricePerPlate = Number(priceRaw);
      if (requiresSoupRaw !== null) updateData.requiresSoup = requiresSoupRaw === 'true';
      if (quantityPerPlate !== null) updateData.quantityPerPlate = quantityPerPlate;
      if (description !== null) updateData.description = description;
      if (availableRaw !== null) updateData.available = availableRaw === 'true';
    } else {
      const body = await req.json();
      updateData = UpdateBaseDishSchema.parse(body);
    }

    if (updateData.name) updateData.slug = slugify(updateData.name);

    const updated = await prisma.baseDish.update({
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
    const dish = await prisma.baseDish.findUnique({
      where: { id: Number(params.id) },
    });
    if (!dish)
      return NextResponse.json(
        { success: false, error: 'Base dish not found' },
        { status: 404 }
      );
    if (dish.imageUrl) await deleteImage(dish.imageUrl);
    await prisma.baseDish.delete({ where: { id: Number(params.id) } });
    return NextResponse.json({
      success: true,
      message: 'Base dish deleted successfully',
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message },
      { status: 500 }
    );
  }
}
