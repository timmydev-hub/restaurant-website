import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/prisma/config';
import { CreateAssortedSchema } from '@/lib/validation';
import { uploadImage, parseFormDataFile } from '@/lib/cloud';

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const name = formData.get('name') as string;
    const description = formData.get('description') as string;
    const pricePerPiece = Number(formData.get('pricePerPiece'));
    const available = formData.get('available') === 'true';

    const parsed = CreateAssortedSchema.parse({ name, description, pricePerPiece, available });

    const buffer = await parseFormDataFile(formData, 'image');
    let imageUrl: string | undefined;
    if (buffer) {
      const upload = await uploadImage(buffer, 'assorted');
      imageUrl = upload.url;
    }

    const item = await prisma.assortedItem.create({
      data: { ...parsed, imageUrl },
    });

    return NextResponse.json({ success: true, data: item }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const items = await prisma.assortedItem.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json({ success: true, data: items });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message },
      { status: 500 }
    );
  }
}
