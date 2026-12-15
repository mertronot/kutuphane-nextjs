'use client';

import { useActionState } from 'react';
import Link from 'next/link';
import { ActionState } from '@/app/actions/odunc-actions';
import { Loader2, ArrowLeft, Save, AlertCircle } from 'lucide-react';

interface BookOption {
  id: string;
  baslik: string;
  stokSayisi: number;
  kategori: { ad: string };
}

interface MemberOption {
  id: string;
  adSoyad: string;
  uyeNo: string;
  aktifMi: boolean;
  _count: { oduncler: number };
}

interface OduncFormProps {
  kitaplar: BookOption[];
  uyeler: MemberOption[];
  action: (prevState: ActionState | null, formData: FormData) => Promise<ActionState>;
  defaultKitapId?: string;
  defaultUyeId?: string;
}

export default function OduncForm({
  kitaplar,
  uyeler,
  action,
  defaultKitapId = '',
  defaultUyeId = '',
}: OduncFormProps) {
  const [state, formAction, isPending] = useActionState(action, null);

  // 14 gün sonrası varsayılan teslim tarihi
  const defaultDueDate = new Date();
  defaultDueDate.setDate(defaultDueDate.getDate() + 14);
  const formattedDefaultDueDate = defaultDueDate.toISOString().split('T')[0];

  // Hata sonrası girilen değerleri koruma (C2)
  const values = {
    kitapId: String(state?.fieldValues?.kitapId ?? defaultKitapId),
    uyeId: String(state?.fieldValues?.uyeId ?? defaultUyeId),
    sonTeslimTarihi: String(state?.fieldValues?.sonTeslimTarihi ?? formattedDefaultDueDate),
    notlar: String(state?.fieldValues?.notlar ?? ''),
  };

  return (
    <div className="max-w-2xl mx-auto bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8">
      <div className="flex items-center justify-between pb-6 border-b border-slate-100">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            Yeni Kitap Ödünç Verme
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Ödünç verirken stok durumu ve üyenin aktif ödünç limiti otomatik denetlenir.
          </p>
        </div>
        <Link
          href="/oduncler"
          className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Vazgeç</span>
        </Link>
      </div>

      {state?.message && !state?.success && (
        <div className="mt-6 p-4 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-sm font-medium flex items-start gap-3">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-rose-600" />
          <div>
            <p className="font-bold">İş Kuralı İhlali / Doğrulama Hatası</p>
            <p className="mt-0.5 text-xs text-rose-600">{state.message}</p>
          </div>
        </div>
      )}

      <form action={formAction} className="mt-6 space-y-5">
        {/* Kitap Seçimi (C2) */}
        <div>
          <label htmlFor="kitapId" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
            Ödünç Verilecek Kitap <span className="text-rose-500">*</span>
          </label>
          <select
            id="kitapId"
            name="kitapId"
            required
            defaultValue={values.kitapId}
            className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-slate-50/40 text-slate-800"
          >
            <option value="">Lütfen Bir Kitap Seçiniz</option>
            {kitaplar.map((k) => (
              <option
                key={k.id}
                value={k.id}
                disabled={k.stokSayisi <= 0}
              >
                {k.baslik} ({k.kategori.ad}) — {k.stokSayisi > 0 ? `Stok: ${k.stokSayisi}` : 'STOK TÜKENDİ'}
              </option>
            ))}
          </select>
          {state?.errors?.kitapId && (
            <p className="text-rose-600 text-xs mt-1 font-medium">{state.errors.kitapId[0]}</p>
          )}
          <p className="text-[11px] text-slate-400 mt-1">
            Kütüphane kuralı: Stoku 0 olan kitaplar seçilemez ve ödünç verilemez.
          </p>
        </div>

        {/* Üye Seçimi (C2) */}
        <div>
          <label htmlFor="uyeId" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
            Ödünç Alacak Üye <span className="text-rose-500">*</span>
          </label>
          <select
            id="uyeId"
            name="uyeId"
            required
            defaultValue={values.uyeId}
            className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-slate-50/40 text-slate-800"
          >
            <option value="">Lütfen Bir Üye Seçiniz</option>
            {uyeler.map((u) => {
              const aktifSayi = u._count.oduncler;
              const limitDolu = aktifSayi >= 3;
              const pasif = !u.aktifMi;
              return (
                <option
                  key={u.id}
                  value={u.id}
                  disabled={limitDolu || pasif}
                >
                  {u.adSoyad} ({u.uyeNo}) — {pasif ? 'PASİF ÜYE' : limitDolu ? `LİMİT DOLU (${aktifSayi}/3)` : `Aktif Ödünç: ${aktifSayi}/3`}
                </option>
              );
            })}
          </select>
          {state?.errors?.uyeId && (
            <p className="text-rose-600 text-xs mt-1 font-medium">{state.errors.uyeId[0]}</p>
          )}
          <p className="text-[11px] text-slate-400 mt-1">
            Kütüphane kuralı: Pasif üyeler ve üzerinde 3 aktif ödünç bulunan üyeler yeni kitap alamaz.
          </p>
        </div>

        {/* Son Teslim Tarihi */}
        <div>
          <label htmlFor="sonTeslimTarihi" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
            Son Teslim Tarihi <span className="text-rose-500">*</span>
          </label>
          <input
            id="sonTeslimTarihi"
            name="sonTeslimTarihi"
            type="date"
            required
            defaultValue={values.sonTeslimTarihi}
            className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-slate-50/40"
          />
          {state?.errors?.sonTeslimTarihi && (
            <p className="text-rose-600 text-xs mt-1 font-medium">{state.errors.sonTeslimTarihi[0]}</p>
          )}
          <p className="text-[11px] text-slate-400 mt-1">Standart ödünç süresi 14 gün olarak önerilmiştir.</p>
        </div>

        {/* Notlar */}
        <div>
          <label htmlFor="notlar" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
            Ödünç Notları (İsteğe Bağlı)
          </label>
          <textarea
            id="notlar"
            name="notlar"
            rows={3}
            defaultValue={values.notlar}
            placeholder="Örn: Araştırma ödevi için ödünç verildi, kitap temiz durumda."
            className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-slate-50/40"
          />
          {state?.errors?.notlar && (
            <p className="text-rose-600 text-xs mt-1 font-medium">{state.errors.notlar[0]}</p>
          )}
        </div>

        <div className="pt-4 flex items-center justify-end gap-3">
          <Link
            href="/oduncler"
            className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition"
          >
            İptal
          </Link>
          <button
            type="submit"
            disabled={isPending}
            className="inline-flex items-center gap-2 px-5 py-2 text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-500 rounded-lg shadow transition disabled:opacity-50"
          >
            {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            <span>Ödünç İşlemini Onayla</span>
          </button>
        </div>
      </form>
    </div>
  );
}
