import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/prisma/config';
import { CreateContactSchema } from '@/lib/validation';
import { sendHtmlEmail } from '@/lib/mailer';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = CreateContactSchema.parse(body);

    const contact = await prisma.contact.create({ data: parsed });

    // Send feedback email to customer
    await sendHtmlEmail(
      contact.email,
      'Contact Initiation Feedback',
      'contact-feedback',
      {
        name: contact.name,
        message: contact.message,
        companyName: 'Karl Experience Lounge',
      }
    );

    // Send notification to admin
    await sendHtmlEmail(
      process.env.MAIL_FROM || 'admin@example.com',
      'New Contact Form Submission',
      'contact-admin',
      {
        name: contact.name,
        email: contact.email,
        message: contact.message,
        receivedAt: new Date().toLocaleString(),
      }
    );

    return NextResponse.json({ success: true, data: contact }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const contacts = await prisma.contact.findMany({
      orderBy: { createdAt: 'desc' },
      include: { responses: { orderBy: { createdAt: 'desc' } } },
    });
    return NextResponse.json({ success: true, data: contacts });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message },
      { status: 500 }
    );
  }
}
