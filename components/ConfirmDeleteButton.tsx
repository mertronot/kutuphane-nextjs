'use client';

import { useState } from 'react';
import { Trash2, AlertTriangle, Loader2 } from 'lucide-react';

interface ConfirmDeleteButtonProps {
  itemId: string;
  itemName: string;
  itemType: 'kitap' | 'odunc' | 'kategori' | 'uye';
  onDelete: (id: string) => Promise<{ success: boolean; error?: string }>;
  buttonLabel?: string;
}

export default function ConfirmDeleteButton({
  itemId,
  itemName,
  itemType,
  onDelete,
  buttonLabel = 'Sil',
}: ConfirmDeleteButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleConfirm = async () => {
    setIsDeleting(true);
    setErrorMessage(null);
    try {
      const res = await onDelete(itemId);
      if (!res.success) {
        setErrorMessage(res.error || 'Silme işlemi sırasında bir hata oluştu.');
      } else {
        setIsOpen(false);
      }
    } catch {
      setErrorMessage('Beklenmeyen bir sunucu hatası oluştu.');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setErrorMessage(null);
          setIsOpen(true);
        }}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md border border-rose-200 text-rose-600 hover:bg-rose-50 hover:border-rose-300 transition"
      >
        <Trash2 className="w-3.5 h-3.5" />
        <span>{buttonLabel}</span>
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6 border border-slate-200 relative">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-bold text-slate-900">Silme Onayı</h3>
                <p className="mt-2 text-sm text-slate-600">
                  <span className="font-semibold text-slate-900">&quot;{itemName}&quot;</span> adlı {itemType} kaydını silmek istediğinize emin misiniz?
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  İlişkili veya aktif ödünç kaydı bulunan varlıklar iş kuralları gereği silinemez.
                </p>

                {errorMessage && (
                  <div className="mt-3 p-3 bg-rose-50 border border-rose-200 rounded-lg text-rose-700 text-xs font-medium">
                    ⚠️ {errorMessage}
                  </div>
                )}
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                disabled={isDeleting}
                className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition"
              >
                İptal
              </button>
              <button
                type="button"
                onClick={handleConfirm}
                disabled={isDeleting}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-lg transition disabled:opacity-50"
              >
                {isDeleting && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>Evet, Sil</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
