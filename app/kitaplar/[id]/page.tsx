import Link from 'next/link';
import { notFound } from 'next/navigation';
import prisma from '@/lib/prisma';
import { deleteKitap } from '@/app/actions/kitap-actions';
import ConfirmDeleteButton from '@/components/ConfirmDeleteButton';
import StatusBadge from '@/components/StatusBadge';
import { ArrowLeft, BookOpen, Edit3, PlusCircle, Calendar, Hash, Bookmark, Tag } from 'lucide-react';


interface KitapDetayPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ mesaj?: string }>;
}

export const dynamic = 'force-dynamic';

export default async function KitapDetayPage({ params, searchParams }: KitapDetayPageProps) {
  const { id } = await params;
  const { mesaj } = await searchParams;

  // C6: Detay sayfası ilişkili kayıtları gösteriyor (Kategori ve Odunc kayıtları + Uye bilgisi)
  const kitap = await prisma.kitap.findUnique({
    where: { id },
    include: {
      kategori: true,
      oduncler: {
        orderBy: { oduncTarihi: 'desc' },
        include: {
          uye: {
            select: { id: true, adSoyad: true, uyeNo: true, eposta: true },
          },
        },
      },
    },
  });

  if (!kitap) {
    notFound();
  }

  const aktifOduncSayisi = kitap.oduncler.filter((o) => o.durum === 'AKTIF' || o.durum === 'GECIKTI').length;

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Üst Gezinme & Başarı Bildirimi */}
      <div className="flex items-center justify-between">
        <Link
          href="/kitaplar"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kataloğa Geri Dön</span>
        </Link>

        <div className="flex items-center gap-2">
          <Link
            href={`/kitaplar/${kitap.id}/duzenle`}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-sm transition"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Düzenle</span>
          </Link>
          <ConfirmDeleteButton
            itemId={kitap.id}
            itemName={kitap.baslik}
            itemType="kitap"
            onDelete={deleteKitap}
          />
        </div>
      </div>

      {mesaj === 'kitap_guncellendi' && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-sm font-medium">
          ✓ Kitap bilgileri başarıyla güncellendi.
        </div>
      )}

      {/* Kitap Ana Bilgi Kartı */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
              <Tag className="w-3 h-3" />
              <span>{kitap.kategori.ad}</span>
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              {kitap.baslik}
            </h1>
            <p className="text-base text-slate-600 font-medium">
              Yazar: <span className="text-slate-900 font-semibold">{kitap.yazar}</span>
            </p>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 sm:text-right shrink-0">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">Mevcut Stok</span>
            <span className={`text-2xl font-black ${kitap.stokSayisi > 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
              {kitap.stokSayisi} adet
            </span>
            {kitap.stokSayisi > 0 ? (
              <div className="mt-2">
                <Link
                  href={`/oduncler/yeni?kitapId=${kitap.id}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow"
                >
                  <PlusCircle className="w-3.5 h-3.5" />
                  <span>Ödünç Ver</span>
                </Link>
              </div>
            ) : (
              <p className="text-xs text-rose-500 font-medium mt-1">Ödünç Verilemez</p>
            )}
          </div>
        </div>

        {/* Detay Tablosu */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-slate-100 text-sm">
          <div className="space-y-1">
            <span className="text-xs text-slate-400 flex items-center gap-1">
              <Hash className="w-3.5 h-3.5" /> ISBN
            </span>
            <p className="font-mono font-medium text-slate-800">{kitap.isbn}</p>
          </div>
          <div className="space-y-1">
            <span className="text-xs text-slate-400 flex items-center gap-1">
              <Bookmark className="w-3.5 h-3.5" /> Sayfa Sayısı
            </span>
            <p className="font-medium text-slate-800">{kitap.sayfaSayisi} sayfa</p>
          </div>
          <div className="space-y-1">
            <span className="text-xs text-slate-400 flex items-center gap-1">
              <BookOpen className="w-3.5 h-3.5" /> Aktif Ödünç
            </span>
            <p className="font-medium text-blue-600">{aktifOduncSayisi} adet ödünçte</p>
          </div>
          <div className="space-y-1">
            <span className="text-xs text-slate-400 flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" /> Eklenme Tarihi
            </span>
            <p className="font-medium text-slate-800">{new Date(kitap.createdAt).toLocaleDateString('tr-TR')}</p>
          </div>
        </div>
      </div>

      {/* İlişkili Ödünç Kayıtları Tablosu (C6) */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900">Bu Kitabın Ödünç Hareketleri Geçmişi</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Bu eserin hangi üyeler tarafından ödünç alındığını ve iade durumlarını listeler.
            </p>
          </div>
          <span className="text-xs font-semibold px-2.5 py-1 bg-slate-100 text-slate-700 rounded-full">
            Toplam: {kitap.oduncler.length}
          </span>
        </div>

        {kitap.oduncler.length === 0 ? (
          <div className="p-8 text-center text-slate-500 text-sm">
            Bu kitap için henüz herhangi bir ödünç kaydı açılmamıştır.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-600">
              <thead className="bg-slate-50 text-xs uppercase font-semibold text-slate-500 border-b border-slate-100">
                <tr>
                  <th className="px-5 py-3">Üye</th>
                  <th className="px-5 py-3">Ödünç Tarihi</th>
                  <th className="px-5 py-3">Son Teslim</th>
                  <th className="px-5 py-3">İade Tarihi</th>
                  <th className="px-5 py-3">Durum</th>
                  <th className="px-5 py-3 text-right">Eylem</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {kitap.oduncler.map((odunc) => (
                  <tr key={odunc.id} className="hover:bg-slate-50/70 transition">
                    <td className="px-5 py-3.5">
                      <span className="font-semibold text-slate-900">{odunc.uye.adSoyad}</span>
                      <p className="text-xs text-slate-400 font-mono">{odunc.uye.uyeNo}</p>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-600">
                      {new Date(odunc.oduncTarihi).toLocaleDateString('tr-TR')}
                    </td>
                    <td className="px-5 py-3.5 text-xs font-semibold text-slate-800">
                      {new Date(odunc.sonTeslimTarihi).toLocaleDateString('tr-TR')}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-500">
                      {odunc.iadeTarihi ? new Date(odunc.iadeTarihi).toLocaleDateString('tr-TR') : '—'}
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge durum={odunc.durum} />
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <Link
                        href={`/oduncler/${odunc.id}`}
                        className="text-xs font-semibold text-indigo-600 hover:text-indigo-800"
                      >
                        Görüntüle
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
