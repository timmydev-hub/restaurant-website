import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/prisma/config';
import { UpdateOrderSchema } from '@/lib/validation';
import { sendHtmlEmail } from '@/lib/mailer';
import { OrderStatus } from '@/enums/order';

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const order = await prisma.order.findUnique({
      where: { id: params.id },
      include: {
        orderItems: { include: { product: true } },
        table: true,
      },
    });
    if (!order)
      return NextResponse.json(
        { success: false, error: 'Order not found' },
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
    const parsed = UpdateOrderSchema.parse(body);

    const order = await prisma.order.findUnique({ where: { id: params.id } });
    if (!order)
      return NextResponse.json(
        { success: false, error: 'Order not found' },
        { status: 404 }
      );

    const data: any = {};
    if (parsed.status) data.status = parsed.status;
    if (parsed.paystackRef) data.paystackRef = parsed.paystackRef;
    if (parsed.status === 'PAID') data.paymentDate = new Date();

    const updated = await prisma.order.update({
      where: { id: params.id },
      data,
    });

    if (order.customerEmail) {
      try {
        if (parsed.status === OrderStatus.PAID) {
          await sendHtmlEmail(
            order.customerEmail,
            'Payment Confirmed',
            'payment-confirmed',
            {
              customerName: order.customerName,
              orderId: order.id,
              total: order.totalAmount,
              trackingUrl: `${process.env.BASE_URL || ''}/order/${order.id}`,
            }
          );
        } else if (parsed.status === OrderStatus.READY) {
          await sendHtmlEmail(
            order.customerEmail,
            'Your Order is Ready',
            'order-ready',
            {
              customerName: order.customerName,
              orderId: order.id,
              total: order.totalAmount,
              trackingUrl: `${process.env.BASE_URL || ''}/order/${order.id}`,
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
    await prisma.orderItem.deleteMany({ where: { orderId: params.id } });
    await prisma.order.delete({ where: { id: params.id } });
    return NextResponse.json({
      success: true,
      message: 'Order deleted successfully',
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message },
      { status: 500 }
    );
  }
}
