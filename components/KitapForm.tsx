'use client';

import { useActionState } from 'react';
import Link from 'next/link';
import { ActionState } from '@/app/actions/kitap-actions';
import { Loader2, ArrowLeft, Save } from 'lucide-react';

interface KategoriOption {
  id: string;
  ad: string;
}

interface KitapFormProps {
  kategoriler: KategoriOption[];
  action: (prevState: ActionState | null, formData: FormData) => Promise<ActionState>;
  initialData?: {
    baslik?: string;
    yazar?: string;
    isbn?: string;
    sayfaSayisi?: number;
    stokSayisi?: number;
    kategoriId?: string;
  };
  isEdit?: boolean;
}

export default function KitapForm({
  kategoriler,
  action,
  initialData,
  isEdit = false,
}: KitapFormProps) {
  const [state, formAction, isPending] = useActionState(action, null);

  // Hata sonrası kullanıcının girdiği değeri koru (C2)
  const values = {
    baslik: String(state?.fieldValues?.baslik ?? initialData?.baslik ?? ''),
    yazar: String(state?.fieldValues?.yazar ?? initialData?.yazar ?? ''),
    isbn: String(state?.fieldValues?.isbn ?? initialData?.isbn ?? ''),
    sayfaSayisi: (state?.fieldValues?.sayfaSayisi as number | string | undefined) ?? initialData?.sayfaSayisi ?? '',
    stokSayisi: (state?.fieldValues?.stokSayisi as number | string | undefined) ?? initialData?.stokSayisi ?? '1',
    kategoriId: String(state?.fieldValues?.kategoriId ?? initialData?.kategoriId ?? ''),
  };

  return (
    <div className="max-w-2xl mx-auto bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8">
      <div className="flex items-center justify-between pb-6 border-b border-slate-100">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            {isEdit ? 'Kitap Bilgilerini Güncelle' : 'Kataloğa Yeni Kitap Ekle'}
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Zorunlu alanları eksiksiz doldurunuz. Sunucu tarafında Zod doğrulaması uygulanır.
          </p>
        </div>
        <Link
          href="/kitaplar"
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
        {/* Kitap Başlığı */}
        <div>
          <label htmlFor="baslik" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
            Kitap Başlığı <span className="text-rose-500">*</span>
          </label>
          <input
            id="baslik"
            name="baslik"
            type="text"
            required
            defaultValue={values.baslik}
            placeholder="Örn: Suç ve Ceza"
            className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500 bg-slate-50/40"
          />
          {state?.errors?.baslik && (
            <p className="text-rose-600 text-xs mt-1 font-medium">{state.errors.baslik[0]}</p>
          )}
        </div>

        {/* Yazar */}
        <div>
          <label htmlFor="yazar" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
            Yazar <span className="text-rose-500">*</span>
          </label>
          <input
            id="yazar"
            name="yazar"
            type="text"
            required
            defaultValue={values.yazar}
            placeholder="Örn: Fyodor Dostoyevski"
            className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500 bg-slate-50/40"
          />
          {state?.errors?.yazar && (
            <p className="text-rose-600 text-xs mt-1 font-medium">{state.errors.yazar[0]}</p>
          )}
        </div>

        {/* Kategori Select & ISBN */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="kategoriId" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Kategori <span className="text-rose-500">*</span>
            </label>
            <select
              id="kategoriId"
              name="kategoriId"
              required
              defaultValue={values.kategoriId}
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500 bg-slate-50/40 text-slate-800"
            >
              <option value="">Kategori Seçiniz</option>
              {kategoriler.map((kat) => (
                <option key={kat.id} value={kat.id}>
                  {kat.ad}
                </option>
              ))}
            </select>
            {state?.errors?.kategoriId && (
              <p className="text-rose-600 text-xs mt-1 font-medium">{state.errors.kategoriId[0]}</p>
            )}
          </div>

          <div>
            <label htmlFor="isbn" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              ISBN Numarası <span className="text-rose-500">*</span>
            </label>
            <input
              id="isbn"
              name="isbn"
              type="text"
              required
              defaultValue={values.isbn}
              placeholder="Örn: 978-9750719387"
              className="w-full px-3.5 py-2 text-sm font-mono rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500 bg-slate-50/40"
            />
            {state?.errors?.isbn && (
              <p className="text-rose-600 text-xs mt-1 font-medium">{state.errors.isbn[0]}</p>
            )}
          </div>
        </div>

        {/* Sayfa Sayısı & Stok Sayısı */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="sayfaSayisi" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Sayfa Sayısı <span className="text-rose-500">*</span>
            </label>
            <input
              id="sayfaSayisi"
              name="sayfaSayisi"
              type="number"
              min="1"
              required
              defaultValue={values.sayfaSayisi}
              placeholder="Örn: 450"
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500 bg-slate-50/40"
            />
            {state?.errors?.sayfaSayisi && (
              <p className="text-rose-600 text-xs mt-1 font-medium">{state.errors.sayfaSayisi[0]}</p>
            )}
          </div>

          <div>
            <label htmlFor="stokSayisi" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Mevcut Stok Adedi <span className="text-rose-500">*</span>
            </label>
            <input
              id="stokSayisi"
              name="stokSayisi"
              type="number"
              min="0"
              required
              defaultValue={values.stokSayisi}
              placeholder="Örn: 3"
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500 bg-slate-50/40"
            />
            {state?.errors?.stokSayisi && (
              <p className="text-rose-600 text-xs mt-1 font-medium">{state.errors.stokSayisi[0]}</p>
            )}
          </div>
        </div>

        <div className="pt-4 flex items-center justify-end gap-3">
          <Link
            href="/kitaplar"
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
            <span>{isEdit ? 'Değişiklikleri Kaydet' : 'Kitabı Kataloğa Kaydet'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
