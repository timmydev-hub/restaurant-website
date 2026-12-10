import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/prisma/config';
import { uploadImage, deleteImage, parseFormDataFile } from '@/lib/cloud';

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const formData = await req.formData();
    const buffer = await parseFormDataFile(formData, 'file');
    if (!buffer) {
      return NextResponse.json(
        { success: false, error: 'No image provided' },
        { status: 400 }
      );
    }

    const dish = await prisma.baseDish.findUnique({
      where: { id: Number(params.id) },
    });
    if (!dish)
      return NextResponse.json(
        { success: false, error: 'Base dish not found' },
        { status: 404 }
      );

    if (dish.imageUrl) await deleteImage(dish.imageUrl);
    const upload = await uploadImage(buffer, 'base-dishes');

    const updated = await prisma.baseDish.update({
      where: { id: Number(params.id) },
      data: { imageUrl: upload.url },
    });

    return NextResponse.json({ success: true, data: updated });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message },
      { status: 500 }
    );
  }
}
