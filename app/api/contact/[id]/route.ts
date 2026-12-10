import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/prisma/config';
import { sendHtmlEmail } from '@/lib/mailer';

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const contact = await prisma.contact.findUnique({
      where: { id: params.id },
      include: { responses: { orderBy: { createdAt: 'desc' } } },
    });
    if (!contact)
      return NextResponse.json(
        { success: false, error: 'Contact not found' },
        { status: 404 }
      );
    return NextResponse.json({ success: true, data: contact });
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
    const contact = await prisma.contact.findUnique({
      where: { id: params.id },
      include: { responses: { orderBy: { createdAt: 'desc' } } },
    });
    if (!contact)
      return NextResponse.json(
        { success: false, error: 'Contact not found' },
        { status: 404 }
      );

    if (body.responseMessage) {
      const adminName = body.adminName || 'Admin';
      const responseMessage = body.responseMessage;

      await prisma.contactResponse.create({
        data: {
          contactId: contact.id,
          message: responseMessage,
          adminName,
        },
      });

      await prisma.contact.update({
        where: { id: contact.id },
        data: { status: 'RESOLVED' },
      });

      if (contact.email) {
        try {
          await sendHtmlEmail(
            contact.email,
            'Re: Your Inquiry - Karl Experience Lounge',
            'contact-response',
            {
              name: contact.name,
              responseMessage,
              originalMessage: contact.message,
              statusResolved: true,
            }
          );
        } catch (e) { console.error('Email send failed:', e); }
      }
    }

    const updated = await prisma.contact.findUnique({
      where: { id: params.id },
      include: { responses: { orderBy: { createdAt: 'desc' } } },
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
    await prisma.contact.delete({ where: { id: params.id } });
    return NextResponse.json({
      success: true,
      message: 'Contact deleted successfully',
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message },
      { status: 500 }
    );
  }
}
