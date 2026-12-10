import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/prisma/config';
import { hashPassword } from '@/lib/auth';
import { CreateAdminSchema } from '@/lib/validation';

export async function POST(req: NextRequest) {
  try {
    const existing = await prisma.admin.count();
    if (existing > 0) {
      return NextResponse.json(
        { success: false, error: 'Admin already exists. Setup is only available when no admins exist.' },
        { status: 403 }
      );
    }

    const body = await req.json();
    const parsed = CreateAdminSchema.parse(body);
    const hashed = await hashPassword(parsed.password);

    const admin = await prisma.admin.create({
      data: {
        name: parsed.name,
        email: parsed.email,
        passwordHash: hashed,
        role: 'ADMIN',
        isVerified: true,
      },
    });

    const { passwordHash: _, ...safe } = admin as any;
    return NextResponse.json({ success: true, data: safe }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message },
      { status: 500 }
    );
  }
}
