import prisma from '@/lib/prisma';
import { createUye, deleteUye } from '@/app/actions/uye-actions';
import ConfirmDeleteButton from '@/components/ConfirmDeleteButton';
import { Users, PlusCircle, ArrowLeftRight } from 'lucide-react';


export const dynamic = 'force-dynamic';

export default async function UyelerPage() {
  const uyeler = await prisma.uye.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      _count: {
        select: {
          oduncler: { where: { durum: { in: ['AKTIF', 'GECIKTI'] } } },
        },
      },
    },
  });

  async function handleSubmit(formData: FormData) {
    'use server';
    await createUye(formData);
  }

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
          <Users className="w-6 h-6 text-amber-500" />
          <span>Kütüphane Üye Yönetimi</span>
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Kayıtlı okuyucular, üyelik statüleri ve aktif ödünç limitleri (maksimum 3 kitap).
        </p>
      </div>

      {/* Yeni Üye Ekleme Formu */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
        <h2 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
          <PlusCircle className="w-4 h-4 text-emerald-600" />
          <span>Yeni Üye Kaydı Aç</span>
        </h2>
        <form action={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label htmlFor="adSoyad" className="block text-xs font-bold text-slate-700 uppercase mb-1">
              Ad Soyad *
            </label>
            <input
              id="adSoyad"
              name="adSoyad"
              type="text"
              required
              placeholder="Örn: Zeynep Kaya"
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500 bg-slate-50/50"
            />
          </div>
          <div>
            <label htmlFor="uyeNo" className="block text-xs font-bold text-slate-700 uppercase mb-1">
              Üye No *
            </label>
            <input
              id="uyeNo"
              name="uyeNo"
              type="text"
              required
              placeholder="Örn: UYE-1020"
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500 bg-slate-50/50 font-mono"
            />
          </div>
          <div>
            <label htmlFor="eposta" className="block text-xs font-bold text-slate-700 uppercase mb-1">
              E-Posta *
            </label>
            <input
              id="eposta"
              name="eposta"
              type="email"
              required
              placeholder="Örn: zeynep@bto303.edu.tr"
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500 bg-slate-50/50"
            />
          </div>
          <div>
            <label htmlFor="telefon" className="block text-xs font-bold text-slate-700 uppercase mb-1">
              Telefon *
            </label>
            <div className="flex gap-2">
              <input
                id="telefon"
                name="telefon"
                type="text"
                required
                placeholder="Örn: 05551234567"
                className="flex-1 px-3 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500 bg-slate-50/50"
              />
              <button
                type="submit"
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm rounded-lg shadow transition shrink-0"
              >
                Kaydet
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* Üyeler Listesi */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <span className="text-xs font-bold uppercase text-slate-500">Kayıtlı Okuyucular</span>
          <span className="text-xs font-semibold px-2.5 py-0.5 bg-slate-100 rounded-full text-slate-600">
            Toplam: {uyeler.length}
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-50 text-xs uppercase font-semibold text-slate-500 border-b border-slate-100">
              <tr>
                <th className="px-5 py-3">Üye Adı</th>
                <th className="px-5 py-3">Üye No</th>
                <th className="px-5 py-3">İletişim</th>
                <th className="px-5 py-3">Aktif Ödünç</th>
                <th className="px-5 py-3">Durum</th>
                <th className="px-5 py-3 text-right">Eylem</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {uyeler.map((u) => {
                const aktifSayi = u._count.oduncler;
                return (
                  <tr key={u.id} className="hover:bg-slate-50/70 transition">
                    <td className="px-5 py-3.5 font-bold text-slate-900">
                      {u.adSoyad}
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs text-slate-600">
                      {u.uyeNo}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-500">
                      <p>{u.eposta}</p>
                      <p>{u.telefon}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full ${
                        aktifSayi >= 3 ? 'bg-rose-100 text-rose-700' : 'bg-slate-100 text-slate-700'
                      }`}>
                        <ArrowLeftRight className="w-3 h-3" />
                        {aktifSayi}/3 kitap
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      {u.aktifMi ? (
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-emerald-50 text-emerald-700">
                          Aktif
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-rose-50 text-rose-700">
                          Pasif
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <ConfirmDeleteButton
                        itemId={u.id}
                        itemName={u.adSoyad}
                        itemType="uye"
                        onDelete={deleteUye}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
