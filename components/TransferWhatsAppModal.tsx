'use client';

import { useEffect, useMemo, useState } from 'react';
import { ExternalLink, MessageCircle, X } from 'lucide-react';

const WHATSAPP_DISPLAY = '09163526165';
const WHATSAPP_NUMBER = '2349163526165';

interface TransferWhatsAppModalProps {
  open: boolean;
  orderId?: string | number;
  onClose: () => void;
}

export default function TransferWhatsAppModal({ open, orderId, onClose }: TransferWhatsAppModalProps) {
  const [remaining, setRemaining] = useState(5);
  const whatsappUrl = useMemo(() => {
    const orderText = orderId ? ` for order #${orderId}` : '';
    const message = `Hello Karl Experience Lounge, I have made a bank transfer${orderText}. I am sending my proof of payment.`;
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  }, [orderId]);

  useEffect(() => {
    if (!open) return;

    setRemaining(5);
    const timer = window.setInterval(() => {
      setRemaining(current => {
        if (current <= 1) {
          window.clearInterval(timer);
          window.location.href = whatsappUrl;
          return 0;
        }
        return current - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [open, whatsappUrl]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-stone-950/60 px-4 backdrop-blur-sm">
      <div role="dialog" aria-modal="true" aria-labelledby="transfer-title" className="relative w-full max-w-md rounded-3xl bg-white p-7 shadow-2xl">
        <button type="button" onClick={onClose} aria-label="Close" className="absolute right-4 top-4 rounded-full p-2 text-stone-400 transition-colors hover:bg-stone-100 hover:text-stone-700">
          <X className="h-5 w-5" />
        </button>
        <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#f3e3c1] text-[#6b3f1d]">
          <MessageCircle className="h-7 w-7" />
        </div>
        <p className="mb-2 text-sm font-semibold uppercase tracking-[0.18em] text-[#9a641b]">Payment proof</p>
        <h2 id="transfer-title" className="text-2xl font-bold text-stone-900">Send your proof on WhatsApp</h2>
        <p className="mt-3 text-sm leading-6 text-stone-600">
          Please send your transfer receipt to our WhatsApp number so our team can verify your payment.
        </p>
        <div className="mt-5 rounded-2xl border border-[#ead7b0] bg-[#fffaf0] p-4 text-center">
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-stone-500">WhatsApp</p>
          <p className="mt-1 text-xl font-bold tracking-wide text-[#6b3f1d]">{WHATSAPP_DISPLAY}</p>
        </div>
        <div className="mt-5 flex items-center gap-3 rounded-2xl bg-stone-100 p-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#6b3f1d] text-lg font-bold text-white">{remaining}</div>
          <p className="text-sm font-medium leading-5 text-stone-700">Redirecting you to WhatsApp automatically…</p>
        </div>
        <a href={whatsappUrl} className="mt-5 flex items-center justify-center gap-2 rounded-xl bg-[#6b3f1d] px-4 py-3 font-semibold text-white transition-colors hover:bg-[#4f2d16]">
          Send proof now <ExternalLink className="h-4 w-4" />
        </a>
        <button type="button" onClick={onClose} className="mt-3 w-full rounded-xl px-4 py-3 text-sm font-medium text-stone-500 transition-colors hover:bg-stone-100 hover:text-stone-800">
          View order details instead
        </button>
      </div>
    </div>
  );
}
