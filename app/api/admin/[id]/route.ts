import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/prisma/config';
import { UpdateAdminSchema } from '@/lib/validation';
import { hashPassword } from '@/lib/auth';

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const admin = await prisma.admin.findUnique({ where: { id: params.id } });
    if (!admin)
      return NextResponse.json(
        { success: false, error: 'Admin not found' },
        { status: 404 }
      );
    return NextResponse.json({ success: true, data: admin });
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
    const body = await req.json();
    const parsed = UpdateAdminSchema.parse(body);

    const admin = await prisma.admin.findUnique({ where: { id: params.id } });
    if (!admin)
      return NextResponse.json(
        { success: false, error: 'Admin not found' },
        { status: 404 }
      );

    const data: any = {};
    if (parsed.name) data.name = parsed.name;
    if (parsed.role) data.role = parsed.role;
    if (parsed.password) data.passwordHash = await hashPassword(parsed.password);

    const updated = await prisma.admin.update({
      where: { id: params.id },
      data,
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
    await prisma.admin.delete({ where: { id: params.id } });
    return NextResponse.json({
      success: true,
      message: 'Admin deleted successfully',
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message },
      { status: 500 }
    );
  }
}
