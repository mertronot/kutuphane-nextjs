'use client';

import { useState } from 'react';
import { iadeEtOdunc } from '@/app/actions/odunc-actions';
import { CheckCircle2, Loader2 } from 'lucide-react';

interface IadeEtButtonProps {
  oduncId: string;
}

export default function IadeEtButton({ oduncId }: IadeEtButtonProps) {
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleIade = async () => {
    setIsPending(true);
    setError(null);
    try {
      const res = await iadeEtOdunc(oduncId);
      if (!res.success) {
        setError(res.error || 'İade işlemi yapılamadı.');
      }
    } catch {
      setError('İade işlemi sırasında hata oluştu.');
    } finally {
      setIsPending(false);
    }
  };

  return (
    <div className="inline-flex flex-col items-end">
      <button
        type="button"
        onClick={handleIade}
        disabled={isPending}
        className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-bold rounded-md bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm transition disabled:opacity-50"
      >
        {isPending ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
        ) : (
          <CheckCircle2 className="w-3.5 h-3.5" />
        )}
        <span>İade Al</span>
      </button>
      {error && <span className="text-[10px] text-rose-600 mt-0.5">{error}</span>}
    </div>
  );
}
