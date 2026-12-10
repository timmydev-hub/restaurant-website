import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/prisma/config';
import { UpdateProductSchema } from '@/lib/validation';
import { uploadImage, deleteImage, parseFormDataFile } from '@/lib/cloud';

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const product = await prisma.product.findUnique({
      where: { id: params.id },
      include: { category: true },
    });
    if (!product)
      return NextResponse.json(
        { success: false, error: 'Product not found' },
        { status: 404 }
      );
    return NextResponse.json({ success: true, data: product });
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
      const priceRaw = formData.get('price');
      const categoryId = formData.get('categoryId') as string | null;

      if (name) updateData.name = name;
      if (description) updateData.description = description;
      if (priceRaw) updateData.price = Number(priceRaw);
      if (categoryId) updateData.categoryId = categoryId;

      const buffer = await parseFormDataFile(formData, 'file');
      if (buffer) {
        const product = await prisma.product.findUnique({ where: { id: params.id } });
        if (product?.imageUrl) await deleteImage(product.imageUrl);
        const upload = await uploadImage(buffer, 'products');
        updateData.imageUrl = upload.url;
      }
    } else {
      const body = await req.json();
      updateData = UpdateProductSchema.parse(body);
    }

    const updated = await prisma.product.update({
      where: { id: params.id },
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
    const product = await prisma.product.findUnique({ where: { id: params.id } });
    if (!product)
      return NextResponse.json(
        { success: false, error: 'Product not found' },
        { status: 404 }
      );
    if (product.imageUrl) await deleteImage(product.imageUrl);
    await prisma.product.delete({ where: { id: params.id } });
    return NextResponse.json({
      success: true,
      message: 'Product deleted successfully',
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message },
      { status: 500 }
    );
  }
}
