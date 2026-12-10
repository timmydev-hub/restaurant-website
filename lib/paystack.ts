import { v4 as uuidv4 } from 'uuid';

const PAYSTACK_SECRET = process.env.PAYSTACK_SECRET;

interface PaystackInitResponse {
  status: boolean;
  message: string;
  data: {
    authorization_url: string;
    access_code: string;
    reference: string;
  };
}

interface PaystackVerifyResponse {
  status: boolean;
  message: string;
  data: {
    status: string;
    reference: string;
    amount: number;
    customer: { email: string };
  };
}

export async function initializeTransaction(
  email: string,
  amount: number
): Promise<PaystackInitResponse> {
  const url = 'https://api.paystack.co/transaction/initialize';
  const headers = {
    Authorization: `Bearer ${PAYSTACK_SECRET}`,
    'Content-Type': 'application/json',
  };

  const response = await fetch(url, {
    method: 'POST',
    headers,
    body: JSON.stringify({ email, amount: amount * 100 }),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`Paystack init error: ${err}`);
  }

  return response.json();
}

export async function verifyTransaction(
  reference: string
): Promise<PaystackVerifyResponse> {
  const url = `https://api.paystack.co/transaction/verify/${reference}`;
  const headers = { Authorization: `Bearer ${PAYSTACK_SECRET}` };

  const response = await fetch(url, { headers });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`Paystack verify error: ${err}`);
  }

  return response.json();
}

export async function verifyWebhookSignature(
  payload: any,
  signature: string
): Promise<boolean> {
  if (!PAYSTACK_SECRET) throw new Error('Paystack secret key not configured');

  const crypto = await import('crypto');
  const hash = crypto
    .createHmac('sha512', PAYSTACK_SECRET)
    .update(JSON.stringify(payload))
    .digest('hex');

  return hash === signature;
}

export function generatePaystackRef(): string {
  return uuidv4();
}
