import { NextRequest, NextResponse } from 'next/server';
import { uploadImage, parseFormDataFile } from '@/lib/cloud';

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const buffer = await parseFormDataFile(formData, 'file');
    if (!buffer) {
      return NextResponse.json({ success: false, error: 'No file provided' }, { status: 400 });
    }

    const upload = await uploadImage(buffer, 'uploads');
    return NextResponse.json({ success: true, data: upload });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
