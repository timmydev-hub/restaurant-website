import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/prisma/config';
import { CreateProductSchema } from '@/lib/validation';
import { uploadImage, parseFormDataFile } from '@/lib/cloud';

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const name = formData.get('name') as string;
    const description = formData.get('description') as string;
    const price = Number(formData.get('price'));
    const categoryId = formData.get('categoryId') as string;

    const parsed = CreateProductSchema.parse({ name, description, price, categoryId });

    const category = await prisma.category.findUnique({ where: { id: categoryId } });
    if (!category)
      return NextResponse.json(
        { success: false, error: 'Category not found' },
        { status: 404 }
      );

    const buffer = await parseFormDataFile(formData, 'file');
    let imageUrl: string | undefined;
    if (buffer) {
      const upload = await uploadImage(buffer, 'products');
      imageUrl = upload.url;
    }

    const product = await prisma.product.create({
      data: { ...parsed, imageUrl },
    });

    return NextResponse.json({ success: true, data: product }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const products = await prisma.product.findMany({
      include: { category: true },
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json({ success: true, data: products });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message },
      { status: 500 }
    );
  }
}
