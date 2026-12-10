import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/prisma/config';
import { CreateBaseDishSchema } from '@/lib/validation';
import { uploadImage, parseFormDataFile } from '@/lib/cloud';
import { slugify } from '@/lib/utils';

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const name = formData.get('name') as string;
    const pricePerPlate = Number(formData.get('pricePerPlate'));
    const requiresSoup = formData.get('requiresSoup') === 'true';
    const quantityPerPlate = formData.get('quantityPerPlate') as string;
    const description = formData.get('description') as string;
    const available = formData.get('available') === 'true';

    const parsed = CreateBaseDishSchema.parse({
      name, pricePerPlate, requiresSoup, quantityPerPlate, description, available
    });

    const buffer = await parseFormDataFile(formData, 'image');
    let imageUrl: string | undefined;
    if (buffer) {
      const upload = await uploadImage(buffer, 'base-dishes');
      imageUrl = upload.url;
    }

    const dish = await prisma.baseDish.create({
      data: {
        ...parsed,
        slug: slugify(parsed.name),
        imageUrl,
      },
    });

    return NextResponse.json({ success: true, data: dish }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const dishes = await prisma.baseDish.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json({ success: true, data: dishes });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message },
      { status: 500 }
    );
  }
}
