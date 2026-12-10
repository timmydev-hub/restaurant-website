'use client';
import { useState, useEffect } from 'react';
import { Clock, CircleAlert as AlertCircle } from 'lucide-react';

interface OrderCountdownProps {
  status: string;
  createdAt: string;
  updatedAt: string;
}

export default function OrderCountdown({ status, createdAt, updatedAt }: OrderCountdownProps) {
  const showCountdown = status === 'PAID' || status === 'PREPARING';
  const [timeLeft, setTimeLeft] = useState('');
  const [expired, setExpired] = useState(false);

  useEffect(() => {
    if (!showCountdown) return;

    function update() {
      const referenceTime = new Date(updatedAt || createdAt).getTime();
      const twoHoursMs = 2 * 60 * 60 * 1000;
      const endTime = referenceTime + twoHoursMs;
      const now = Date.now();
      const diff = endTime - now;

      if (diff <= 0) {
        setTimeLeft('00:00:00');
        setExpired(true);
        return;
      }

      setExpired(false);
      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);
      setTimeLeft(
        `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
      );
    }

    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [showCountdown, updatedAt, createdAt]);

  if (!showCountdown) return null;

  return (
    <div className={`rounded-xl border p-4 ${expired ? 'bg-gray-50 border-gray-200' : 'bg-blue-50 border-blue-200'}`}>
      <div className="flex items-center gap-3">
        <Clock className={`w-5 h-5 ${expired ? 'text-gray-400' : 'text-blue-600 animate-pulse'}`} />
        <div>
          <p className={`text-sm font-semibold ${expired ? 'text-gray-600' : 'text-blue-900'}`}>
            {expired ? 'Preparation time elapsed' : 'Estimated ready time'}
          </p>
          <p className={`text-2xl font-bold font-mono ${expired ? 'text-gray-500' : 'text-blue-700'}`}>
            {timeLeft}
          </p>
        </div>
      </div>
    </div>
  );
}
