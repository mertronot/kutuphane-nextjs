'use client';

import { useActionState } from 'react';
import Link from 'next/link';
import { ActionState } from '@/app/actions/odunc-actions';
import { Loader2, ArrowLeft, Save } from 'lucide-react';

interface OduncDuzenleFormProps {
  odunc: {
    id: string;
    durum: string;
    sonTeslimTarihi: Date;
    iadeTarihi: Date | null;
    notlar: string | null;
    kitap: { baslik: string };
    uye: { adSoyad: string };
  };
  action: (prevState: ActionState | null, formData: FormData) => Promise<ActionState>;
}

export default function OduncDuzenleForm({ odunc, action }: OduncDuzenleFormProps) {
  const [state, formAction, isPending] = useActionState(action, null);

  const formattedSonTeslim = new Date(odunc.sonTeslimTarihi).toISOString().split('T')[0];
  const formattedIade = odunc.iadeTarihi
    ? new Date(odunc.iadeTarihi).toISOString().split('T')[0]
    : '';

  const values = {
    durum: String(state?.fieldValues?.durum ?? odunc.durum),
    sonTeslimTarihi: String(state?.fieldValues?.sonTeslimTarihi ?? formattedSonTeslim),
    iadeTarihi: String(state?.fieldValues?.iadeTarihi ?? formattedIade),
    notlar: String(state?.fieldValues?.notlar ?? odunc.notlar ?? ''),
  };

  return (
    <div className="max-w-2xl mx-auto bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8">
      <div className="flex items-center justify-between pb-6 border-b border-slate-100">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Ödünç Kaydını Düzenle</h1>
          <p className="text-xs text-slate-500 mt-1">
            {odunc.kitap.baslik} &bull; {odunc.uye.adSoyad}
          </p>
        </div>
        <Link
          href={`/oduncler/${odunc.id}`}
          className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Vazgeç</span>
        </Link>
      </div>

      {state?.message && !state?.success && (
        <div className="mt-6 p-4 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-sm font-medium">
          ⚠️ {state.message}
        </div>
      )}

      <form action={formAction} className="mt-6 space-y-5">
        <div>
          <label htmlFor="durum" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
            Ödünç Durumu <span className="text-rose-500">*</span>
          </label>
          <select
            id="durum"
            name="durum"
            required
            defaultValue={values.durum}
            className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500 bg-slate-50/40 text-slate-800"
          >
            <option value="AKTIF">● Aktif Ödünç</option>
            <option value="GECIKTI">⚠️ Gecikti</option>
            <option value="IADE_EDILDI">✓ İade Edildi</option>
          </select>
          {state?.errors?.durum && (
            <p className="text-rose-600 text-xs mt-1 font-medium">{state.errors.durum[0]}</p>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500 bg-slate-50/40"
            />
            {state?.errors?.sonTeslimTarihi && (
              <p className="text-rose-600 text-xs mt-1 font-medium">{state.errors.sonTeslimTarihi[0]}</p>
            )}
          </div>

          <div>
            <label htmlFor="iadeTarihi" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              İade Edilme Tarihi
            </label>
            <input
              id="iadeTarihi"
              name="iadeTarihi"
              type="date"
              defaultValue={values.iadeTarihi}
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500 bg-slate-50/40"
            />
          </div>
        </div>

        <div>
          <label htmlFor="notlar" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
            İşlem Notları
          </label>
          <textarea
            id="notlar"
            name="notlar"
            rows={3}
            defaultValue={values.notlar}
            className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500 bg-slate-50/40"
          />
        </div>

        <div className="pt-4 flex items-center justify-end gap-3">
          <Link
            href={`/oduncler/${odunc.id}`}
            className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition"
          >
            İptal
          </Link>
          <button
            type="submit"
            disabled={isPending}
            className="inline-flex items-center gap-2 px-5 py-2 text-sm font-bold text-slate-950 bg-amber-500 hover:bg-amber-400 rounded-lg shadow transition disabled:opacity-50"
          >
            {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            <span>Değişiklikleri Kaydet</span>
          </button>
        </div>
      </form>
    </div>
  );
}
