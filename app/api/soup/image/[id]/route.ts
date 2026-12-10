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

    const soup = await prisma.soup.findUnique({
      where: { id: Number(params.id) },
    });
    if (!soup)
      return NextResponse.json(
        { success: false, error: 'Soup not found' },
        { status: 404 }
      );

    if (soup.imageUrl) await deleteImage(soup.imageUrl);
    const upload = await uploadImage(buffer, 'soups');

    const updated = await prisma.soup.update({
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
