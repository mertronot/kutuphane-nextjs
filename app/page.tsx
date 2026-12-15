import Link from 'next/link';
import prisma from '@/lib/prisma';
import { BookOpen, ArrowLeftRight, AlertCircle, Users, PlusCircle, CheckCircle2 } from 'lucide-react';
import StatusBadge from '@/components/StatusBadge';


export const dynamic = 'force-dynamic';

export default async function HomePage() {
  // İstatistikleri N+1 olmaksızın paralel sorguluyoruz (B4)
  const [toplamKitap, toplamUye, aktifOduncler, gecikenOduncler, sonOduncler] = await Promise.all([
    prisma.kitap.count(),
    prisma.uye.count(),
    prisma.odunc.count({ where: { durum: 'AKTIF' } }),
    prisma.odunc.count({ where: { durum: 'GECIKTI' } }),
    prisma.odunc.findMany({
      take: 5,
      orderBy: { oduncTarihi: 'desc' },
      include: {
        kitap: { select: { id: true, baslik: true, yazar: true } },
        uye: { select: { id: true, adSoyad: true, uyeNo: true } },
      },
    }),
  ]);

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Konsept Başlık Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-950 rounded-2xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="relative z-10 max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/30">
            <span>BTÖ-303 Ara Uygulama 2</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
            Kütüphane Ödünç ve Envanter Yönetim Paneli
          </h1>
          <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
            Kitap kataloglama, üye hareketleri ve iade takip operasyonlarını saf iş kuralları ile hatasız ve güvenle yönetin.
          </p>
          <div className="pt-3 flex flex-wrap items-center gap-3">
            <Link
              href="/oduncler/yeni"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm shadow transition"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Yeni Ödünç Kaydı Aç</span>
            </Link>
            <Link
              href="/kitaplar/yeni"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-sm border border-slate-700 shadow transition"
            >
              <BookOpen className="w-4 h-4" />
              <span>Yeni Kitap Ekle</span>
            </Link>
          </div>
        </div>
      </div>

      {/* İstatistik Metrik Kartları */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Katalog Kitapları</p>
            <p className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">{toplamKitap}</p>
            <Link href="/kitaplar" className="text-xs font-medium text-amber-600 hover:text-amber-700 mt-2 inline-block">
              Kitapları Listele &rarr;
            </Link>
          </div>
          <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <BookOpen className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Aktif Ödünçler</p>
            <p className="text-2xl sm:text-3xl font-bold text-blue-600 mt-1">{aktifOduncler}</p>
            <Link href="/oduncler?durum=AKTIF" className="text-xs font-medium text-blue-600 hover:text-blue-700 mt-2 inline-block">
              Aktifleri İncele &rarr;
            </Link>
          </div>
          <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <ArrowLeftRight className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Geciken İadeler</p>
            <p className="text-2xl sm:text-3xl font-bold text-rose-600 mt-1">{gecikenOduncler}</p>
            <Link href="/oduncler?durum=GECIKTI" className="text-xs font-medium text-rose-600 hover:text-rose-700 mt-2 inline-block">
              Gecikenleri Gör &rarr;
            </Link>
          </div>
          <div className="w-12 h-12 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
            <AlertCircle className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Kayıtlı Üyeler</p>
            <p className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">{toplamUye}</p>
            <Link href="/uyeler" className="text-xs font-medium text-emerald-600 hover:text-emerald-700 mt-2 inline-block">
              Üye Listesi &rarr;
            </Link>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <Users className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Son Ödünç Hareketleri Tablosu */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-amber-500" />
            <h2 className="text-base font-bold text-slate-900">Son Ödünç İşlemleri</h2>
          </div>
          <Link
            href="/oduncler"
            className="text-xs font-semibold text-amber-600 hover:text-amber-700"
          >
            Tümünü Görüntüle
          </Link>
        </div>

        {sonOduncler.length === 0 ? (
          <div className="p-8 text-center text-slate-500 text-sm">
            Henüz ödünç işlemi bulunmamaktadır.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-600">
              <thead className="bg-slate-50 text-xs uppercase font-semibold text-slate-500 border-b border-slate-100">
                <tr>
                  <th className="px-5 py-3">Kitap</th>
                  <th className="px-5 py-3">Üye</th>
                  <th className="px-5 py-3">Ödünç Tarihi</th>
                  <th className="px-5 py-3">Son Teslim</th>
                  <th className="px-5 py-3">Durum</th>
                  <th className="px-5 py-3 text-right">Eylem</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {sonOduncler.map((odunc) => (
                  <tr key={odunc.id} className="hover:bg-slate-50/70 transition">
                    <td className="px-5 py-3.5">
                      <Link
                        href={`/kitaplar/${odunc.kitap.id}`}
                        className="font-semibold text-slate-900 hover:text-amber-600"
                      >
                        {odunc.kitap.baslik}
                      </Link>
                      <p className="text-xs text-slate-400">{odunc.kitap.yazar}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="font-medium text-slate-800">{odunc.uye.adSoyad}</span>
                      <p className="text-xs text-slate-400">{odunc.uye.uyeNo}</p>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-500">
                      {new Date(odunc.oduncTarihi).toLocaleDateString('tr-TR')}
                    </td>
                    <td className="px-5 py-3.5 text-xs font-medium text-slate-700">
                      {new Date(odunc.sonTeslimTarihi).toLocaleDateString('tr-TR')}
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge durum={odunc.durum} />
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <Link
                        href={`/oduncler/${odunc.id}`}
                        className="text-xs font-semibold text-indigo-600 hover:text-indigo-800"
                      >
                        İncele
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
