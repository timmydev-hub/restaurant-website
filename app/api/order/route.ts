import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/prisma/config';
import { CreateOrderSchema } from '@/lib/validation';
import { initializeTransaction, generatePaystackRef } from '@/lib/paystack';
import { sendHtmlEmail } from '@/lib/mailer';
import { OrderStatus, PaymentMethod } from '@/types';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = CreateOrderSchema.parse(body);

    if (!parsed.orderItems || parsed.orderItems.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Order must have at least one item' },
        { status: 400 }
      );
    }

    // Verify products and calculate total
    const productIds = parsed.orderItems.map((item) => item.productId);
    const products = await prisma.product.findMany({
      where: { id: { in: productIds } },
    });

    if (products.length !== parsed.orderItems.length) {
      return NextResponse.json(
        { success: false, error: 'Some products were not found' },
        { status: 400 }
      );
    }

    const calculatedTotal = parsed.orderItems.reduce((sum, item) => {
      const product = products.find((p) => p.id === item.productId);
      if (!product) return sum;
      return sum + product.price * item.quantity;
    }, 0);

    if (calculatedTotal !== parsed.totalAmount) {
      return NextResponse.json(
        { success: false, error: 'Total amount mismatch' },
        { status: 400 }
      );
    }

    const order = await prisma.order.create({
      data: {
        customerName: parsed.customerName,
        customerEmail: parsed.customerEmail,
        customerPhone: parsed.customerPhone,
        customerBank: parsed.customerBank,
        acctName: parsed.acctName,
        acctNumber: parsed.acctNumber,
        orderType: parsed.orderType,
        paymentMethod: parsed.paymentMethod,
        totalAmount: calculatedTotal,
        status: OrderStatus.PENDING_PAYMENT,
        paystackRef: generatePaystackRef(),
        deliveryAddress: parsed.deliveryAddress,
        tableId: parsed.tableId,
        orderItems: {
          create: parsed.orderItems.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
            price: products.find((p) => p.id === item.productId)?.price || 0,
          })),
        },
      },
    });

    if (parsed.customerEmail) {
      try {
        await sendHtmlEmail(
          parsed.customerEmail,
          'Order Confirmation',
          'order-confirmation',
          {
            customerName: order.customerName,
            orderId: order.id,
            status: order.status,
            total: order.totalAmount,
          }
        );
      } catch (e) { console.error('Email send failed:', e); }
    }

    if (parsed.paymentMethod === PaymentMethod.PAYSTACK) {
      const paymentInit = await initializeTransaction(
        order.customerEmail,
        calculatedTotal
      );

      await prisma.order.update({
        where: { id: order.id },
        data: { paystackRef: paymentInit.data.reference },
      });

      return NextResponse.json({
        success: true,
        data: {
          message: 'Order created, redirect to payment',
          order,
          paymentUrl: paymentInit.data.authorization_url,
        },
      });
    }

    return NextResponse.json({
      success: true,
      data: { message: 'Order created successfully', order },
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const orders = await prisma.order.findMany({
      include: {
        orderItems: { include: { product: true } },
        table: true,
      },
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json({ success: true, data: orders });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message },
      { status: 500 }
    );
  }
}
