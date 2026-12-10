import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/prisma/config';
import { sendHtmlEmail } from '@/lib/mailer';
import { OrderStatus } from '@/enums/order';

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const order = await prisma.customOrder.findUnique({
      where: { id: Number(params.id) },
      include: {
        baseItem: { include: { baseDish: true, soup: true } },
        assortedItems: { include: { assortedItems: true } },
        ingredientRows: { include: { Ingredient: true } },
      },
    });
    if (!order)
      return NextResponse.json(
        { success: false, error: 'Custom order not found' },
        { status: 404 }
      );
    return NextResponse.json({ success: true, data: order });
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
    const order = await prisma.customOrder.findUnique({
      where: { id: Number(params.id) },
    });
    if (!order)
      return NextResponse.json(
        { success: false, error: 'Custom order not found' },
        { status: 404 }
      );

    const data: any = {};
    if (body.status) {
      data.status = body.status;
      if (body.status === 'PAID') data.paymentDate = new Date();
    }
    if (body.paystackRef) data.paystackRef = body.paystackRef;

    const updated = await prisma.customOrder.update({
      where: { id: Number(params.id) },
      data,
      include: {
        baseItem: { include: { baseDish: true, soup: true } },
        assortedItems: { include: { assortedItems: true } },
        ingredientRows: { include: { Ingredient: true } },
      },
    });

    if (order.customerEmail) {
      try {
        if (body.status === OrderStatus.PAID) {
          await sendHtmlEmail(
            order.customerEmail,
            'Payment Confirmed',
            'payment-confirmed',
            {
              customerName: order.customerName,
              orderId: order.id,
              total: Number(order.totalAmount),
              trackingUrl: `${process.env.BASE_URL || ''}/custom-order/${order.id}`,
            }
          );
        } else if (body.status === OrderStatus.READY) {
          await sendHtmlEmail(
            order.customerEmail,
            'Your Custom Order is Ready',
            'order-ready',
            {
              customerName: order.customerName,
              orderId: order.id,
              total: Number(order.totalAmount),
              trackingUrl: `${process.env.BASE_URL || ''}/custom-order/${order.id}`,
            }
          );
        }
      } catch (e) { console.error('Email send failed:', e); }
    }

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
    const exists = await prisma.customOrder.findUnique({
      where: { id: Number(params.id) },
    });
    if (!exists)
      return NextResponse.json(
        { success: false, error: 'Custom order not found' },
        { status: 404 }
      );
    await prisma.customOrder.delete({ where: { id: Number(params.id) } });
    return NextResponse.json({
      success: true,
      message: 'Custom order deleted successfully',
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message },
      { status: 500 }
    );
  }
}
