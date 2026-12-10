'use client';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { CustomOrderDraft } from '@/types/custom';

const KEY = 'custom_order_draft';

interface CustomOrderContextType {
  draft: CustomOrderDraft | null;
  saveDraft: (d: CustomOrderDraft) => void;
  clearDraft: () => void;
}

const CustomOrderContext = createContext<CustomOrderContextType | undefined>(undefined);

export function useCustomOrder() {
  const ctx = useContext(CustomOrderContext);
  if (!ctx) throw new Error('useCustomOrder must be used within CustomOrderProvider');
  return ctx;
}

export function CustomOrderProvider({ children }: { children: React.ReactNode }) {
  const [draft, setDraft] = useState<CustomOrderDraft | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem(KEY);
    if (saved) { try { setDraft(JSON.parse(saved)); } catch {} }
  }, []);

  function saveDraft(d: CustomOrderDraft) {
    setDraft(d);
    localStorage.setItem(KEY, JSON.stringify(d));
  }

  function clearDraft() {
    setDraft(null);
    localStorage.removeItem(KEY);
  }

  return (
    <CustomOrderContext.Provider value={{ draft, saveDraft, clearDraft }}>
      {children}
    </CustomOrderContext.Provider>
  );
}
