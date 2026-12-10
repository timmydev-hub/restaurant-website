import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/prisma/config';
import { verifyWebhookSignature } from '@/lib/paystack';
import { OrderStatus } from '@/types';
import { sendHtmlEmail } from '@/lib/mailer';

export async function POST(req: NextRequest) {
  try {
    const signature = req.headers.get('x-paystack-signature') || '';
    const body = await req.json();

    const isValid = await verifyWebhookSignature(body, signature);
    if (!isValid) {
      return NextResponse.json(
        { success: false, error: 'Invalid webhook signature' },
        { status: 400 }
      );
    }

    if (body.event === 'charge.success') {
      const reference = body.data.reference;

      // Try regular order first
      const order = await prisma.order.findUnique({
        where: { paystackRef: reference },
      });

      if (order) {
        await prisma.order.update({
          where: { id: order.id },
          data: { status: OrderStatus.PAID, paymentDate: new Date() },
        });

        if (order.customerEmail) {
          try {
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
          } catch (e) { console.error('Email send failed:', e); }
        }

        return NextResponse.json({ success: true, message: 'Order payment confirmed' });
      }

      // Try custom order
      const customOrder = await prisma.customOrder.findUnique({
        where: { paystackRef: reference },
      });

      if (customOrder) {
        await prisma.customOrder.update({
          where: { id: customOrder.id },
          data: { status: OrderStatus.PAID, paymentDate: new Date() },
        });

        if (customOrder.customerEmail) {
          try {
            await sendHtmlEmail(
              customOrder.customerEmail,
              'Payment Confirmed',
              'payment-confirmed',
              {
                customerName: customOrder.customerName,
                orderId: customOrder.id,
                total: Number(customOrder.totalAmount),
                trackingUrl: `${process.env.BASE_URL || ''}/custom-order/${customOrder.id}`,
              }
            );
          } catch (e) { console.error('Email send failed:', e); }
        }

        return NextResponse.json({ success: true, message: 'Custom order payment confirmed' });
      }

      return NextResponse.json(
        { success: false, error: 'Order not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, message: 'Webhook received' });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message },
      { status: 500 }
    );
  }
}
