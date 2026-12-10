import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/prisma/config';
import { UpdateSoupSchema } from '@/lib/validation';
import { uploadImage, deleteImage, parseFormDataFile } from '@/lib/cloud';

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const soup = await prisma.soup.findUnique({
      where: { id: Number(params.id) },
    });
    if (!soup)
      return NextResponse.json(
        { success: false, error: 'Soup not found' },
        { status: 404 }
      );
    return NextResponse.json({ success: true, data: soup });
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
      const availableRaw = formData.get('available');

      if (name) updateData.name = name;
      if (description !== null) updateData.description = description;
      if (availableRaw !== null) updateData.available = availableRaw === 'true';
    } else {
      const body = await req.json();
      updateData = UpdateSoupSchema.parse(body);
    }

    const updated = await prisma.soup.update({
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
    const soup = await prisma.soup.findUnique({
      where: { id: Number(params.id) },
    });
    if (!soup)
      return NextResponse.json(
        { success: false, error: 'Soup not found' },
        { status: 404 }
      );
    if (soup.imageUrl) await deleteImage(soup.imageUrl);
    await prisma.soup.delete({ where: { id: Number(params.id) } });
    return NextResponse.json({
      success: true,
      message: 'Soup deleted successfully',
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message },
      { status: 500 }
    );
  }
}
