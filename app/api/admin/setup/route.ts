import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/prisma/config';
import { hashPassword } from '@/lib/auth';
import { CreateAdminSchema } from '@/lib/validation';
import { sendHtmlEmail } from '@/lib/mailer';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const setupSecret = req.headers.get('x-setup-secret') || body?.setupSecret;
    if (!process.env.ADMIN_SETUP_SECRET || setupSecret !== process.env.ADMIN_SETUP_SECRET) {
      return NextResponse.json(
        { success: false, error: 'Invalid or missing setup secret.' },
        { status: 403 }
      );
    }

    const existing = await prisma.admin.count();
    if (existing > 0) {
      return NextResponse.json(
        { success: false, error: 'Admin already exists. Setup is only available when no admins exist.' },
        { status: 403 }
      );
    }

    const parsed = CreateAdminSchema.omit({ setupSecret: true }).parse(body);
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

    const baseUrl = process.env.BASE_URL || 'http://localhost:3000';
    try {
      await sendHtmlEmail(parsed.email, 'Your Admin Login Details', 'admin-welcome', {
        name: parsed.name,
        email: parsed.email,
        password: parsed.password,
        role: 'ADMIN',
        loginUrl: `${baseUrl}/admin/login`,
      });
    } catch (mailErr: any) {
      console.error('Failed to send admin welcome email:', mailErr.message);
    }

    const { passwordHash: _, ...safe } = admin as any;
    return NextResponse.json({ success: true, data: safe }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message },
      { status: 500 }
    );
  }
}
