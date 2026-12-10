import { NextResponse } from 'next/server';
import { prisma } from '@/prisma/config';

export async function GET() {
  try {
    const count = await prisma.admin.count();
    return NextResponse.json({ success: true, hasAdmin: count > 0 });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
