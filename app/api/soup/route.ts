import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/prisma/config';
import { CreateSoupSchema } from '@/lib/validation';
import { uploadImage, parseFormDataFile } from '@/lib/cloud';

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const name = formData.get('name') as string;
    const description = formData.get('description') as string;
    const available = formData.get('available') === 'true';

    const parsed = CreateSoupSchema.parse({ name, description, available });

    const buffer = await parseFormDataFile(formData, 'image');
    let imageUrl: string | undefined;
    if (buffer) {
      const upload = await uploadImage(buffer, 'soups');
      imageUrl = upload.url;
    }

    const soup = await prisma.soup.create({
      data: { ...parsed, imageUrl },
    });

    return NextResponse.json({ success: true, data: soup }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const soups = await prisma.soup.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json({ success: true, data: soups });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message },
      { status: 500 }
    );
  }
}
