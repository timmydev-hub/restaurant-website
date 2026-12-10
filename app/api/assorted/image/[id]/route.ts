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

    const item = await prisma.assortedItem.findUnique({
      where: { id: Number(params.id) },
    });
    if (!item)
      return NextResponse.json(
        { success: false, error: 'Assorted item not found' },
        { status: 404 }
      );

    if (item.imageUrl) await deleteImage(item.imageUrl);
    const upload = await uploadImage(buffer, 'assorted');

    const updated = await prisma.assortedItem.update({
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
