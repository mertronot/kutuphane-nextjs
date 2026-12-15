import prisma from '@/lib/prisma';
import { createKategori, deleteKategori } from '@/app/actions/kategori-actions';
import ConfirmDeleteButton from '@/components/ConfirmDeleteButton';
import { Tags, PlusCircle, BookOpen } from 'lucide-react';


export const dynamic = 'force-dynamic';

export default async function KategorilerPage() {
  const kategoriler = await prisma.kategori.findMany({
    orderBy: { ad: 'asc' },
    include: {
      _count: {
        select: { kitaplar: true },
      },
    },
  });

  async function handleSubmit(formData: FormData) {
    'use server';
    await createKategori(formData);
  }

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
          <Tags className="w-6 h-6 text-amber-500" />
          <span>Kütüphane Kategorileri</span>
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Kitapların sınıflandırıldığı tematik konu başlıkları ve raf bölümleri.
        </p>
      </div>

      {/* Yeni Kategori Ekleme Formu */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
        <h2 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
          <PlusCircle className="w-4 h-4 text-emerald-600" />
          <span>Yeni Kategori Oluştur</span>
        </h2>
        <form action={handleSubmit} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label htmlFor="ad" className="block text-xs font-bold text-slate-700 uppercase mb-1">
              Kategori Adı *
            </label>
            <input
              id="ad"
              name="ad"
              type="text"
              required
              placeholder="Örn: Biyografi"
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500 bg-slate-50/50"
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="aciklama" className="block text-xs font-bold text-slate-700 uppercase mb-1">
              Açıklama (İsteğe Bağlı)
            </label>
            <div className="flex gap-2">
              <input
                id="aciklama"
                name="aciklama"
                type="text"
                placeholder="Örn: Yaşam öyküleri ve otobiyografiler"
                className="flex-1 px-3 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500 bg-slate-50/50"
              />
              <button
                type="submit"
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm rounded-lg shadow transition shrink-0"
              >
                Ekle
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* Kategori Listesi Tablosu */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <span className="text-xs font-bold uppercase text-slate-500">Mevcut Kategoriler</span>
          <span className="text-xs font-semibold px-2.5 py-0.5 bg-slate-100 rounded-full text-slate-600">
            Toplam: {kategoriler.length}
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-50 text-xs uppercase font-semibold text-slate-500 border-b border-slate-100">
              <tr>
                <th className="px-5 py-3">Kategori Adı</th>
                <th className="px-5 py-3">Açıklama</th>
                <th className="px-5 py-3">Kayıtlı Kitap</th>
                <th className="px-5 py-3 text-right">Eylem</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {kategoriler.map((kat) => (
                <tr key={kat.id} className="hover:bg-slate-50/70 transition">
                  <td className="px-5 py-3.5 font-bold text-slate-900">
                    {kat.ad}
                  </td>
                  <td className="px-5 py-3.5 text-xs text-slate-500 max-w-xs truncate">
                    {kat.aciklama || '—'}
                  </td>
                  <td className="px-5 py-3.5">
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700 bg-slate-100 px-2.5 py-0.5 rounded-full">
                      <BookOpen className="w-3 h-3 text-slate-400" />
                      {kat._count.kitaplar} kitap
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <ConfirmDeleteButton
                      itemId={kat.id}
                      itemName={kat.ad}
                      itemType="kategori"
                      onDelete={deleteKategori}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
