import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/prisma/config';

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const { searchParams } = new URL(req.url);
    const token = searchParams.get('token');

    const admin = await prisma.admin.findUnique({ where: { id } });
    if (!admin)
      return NextResponse.json(
        { success: false, error: 'Admin not found' },
        { status: 403 }
      );

    if (admin.isVerified)
      return NextResponse.json(
        { success: false, error: 'Admin already verified' },
        { status: 403 }
      );

    if (!admin.verificationToken || admin.verificationToken !== token)
      return NextResponse.json(
        { success: false, error: 'Invalid token' },
        { status: 403 }
      );

    if (admin.verificationExpiry && admin.verificationExpiry < new Date())
      return NextResponse.json(
        { success: false, error: 'Verification expired' },
        { status: 403 }
      );

    await prisma.admin.update({
      where: { id },
      data: {
        isVerified: true,
        verificationToken: null,
        verificationExpiry: null,
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Email verified successfully',
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message },
      { status: 500 }
    );
  }
}
