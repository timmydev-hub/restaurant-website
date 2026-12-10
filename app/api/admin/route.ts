import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/prisma/config';
import { CreateAdminSchema } from '@/lib/validation';
import { hashPassword } from '@/lib/auth';
import { sendHtmlEmail } from '@/lib/mailer';
import { v4 as uuidv4 } from 'uuid';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = CreateAdminSchema.parse(body);

    const checkAdmin = await prisma.admin.findUnique({
      where: { email: parsed.email },
    });

    if (checkAdmin && checkAdmin.isVerified) {
      return NextResponse.json(
        { success: false, error: 'Admin already exists' },
        { status: 403 }
      );
    }

    const hash = await hashPassword(parsed.password);

    let admin;
    if (!checkAdmin) {
      admin = await prisma.admin.create({
        data: {
          name: parsed.name,
          email: parsed.email,
          passwordHash: hash,
          role: parsed.role || 'admin',
        },
      });
    } else {
      admin = checkAdmin;
    }

    // Send verification email
    await sendVerificationEmail(parsed.email);

    return NextResponse.json({ success: true, data: admin }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const admins = await prisma.admin.findMany();
    return NextResponse.json({ success: true, data: admins });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message },
      { status: 500 }
    );
  }
}

async function sendVerificationEmail(email: string) {
  const admin = await prisma.admin.findUnique({ where: { email } });
  if (!admin) throw new Error('Admin not found');
  if (admin.isVerified) throw new Error('Admin already verified');

  const token = uuidv4();
  const expiry = new Date(Date.now() + 24 * 60 * 60 * 1000);

  await sendHtmlEmail(email, 'Verify your email', 'mail-verification', {
    name: admin.name,
    verificationToken: `${process.env.BASE_URL}/api/admin/verify/${admin.id}?token=${token}`,
    expiryDate: expiry.toLocaleDateString(),
  });

  await prisma.admin.update({
    where: { email },
    data: { verificationToken: token, verificationExpiry: expiry },
  });
}
