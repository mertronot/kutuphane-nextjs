import Link from 'next/link';
import prisma from '@/lib/prisma';
import { deleteOdunc } from '@/app/actions/odunc-actions';
import ConfirmDeleteButton from '@/components/ConfirmDeleteButton';
import StatusBadge from '@/components/StatusBadge';
import Pagination from '@/components/Pagination';
import IadeEtButton from '@/components/IadeEtButton';
import { Prisma } from '@prisma/client';
import { ArrowLeftRight, PlusCircle, Search, Filter, Eye, Edit3 } from 'lucide-react';


interface OdunclerPageProps {
  searchParams: Promise<{
    q?: string;
    durum?: string;
    sirala?: string;
    page?: string;
  }>;
}

export const dynamic = 'force-dynamic';

export default async function OdunclerPage({ searchParams }: OdunclerPageProps) {
  const params = await searchParams;
  const q = params.q?.trim() || '';
  const durum = params.durum || '';
  const sirala = params.sirala || 'tarih_desc';
  const requestedPage = Number(params.page);
  const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 && requestedPage <= 1000000 ? requestedPage : 1;
  const pageSize = 8;

  // Filtreleme koşulları (C4)
  const whereCondition: Prisma.OduncWhereInput = {};
  if (q) {
    whereCondition.OR = [
      { kitap: { baslik: { contains: q } } },
      { uye: { adSoyad: { contains: q } } },
      { uye: { uyeNo: { contains: q } } },
    ];
  }
  if (durum) {
    whereCondition.durum = durum;
  }

  // Sıralama (C3: orderBy)
  let orderByCondition: Prisma.OduncOrderByWithRelationInput = { oduncTarihi: 'desc' };
  if (sirala === 'tarih_asc') orderByCondition = { oduncTarihi: 'asc' };
  if (sirala === 'son_teslim_asc') orderByCondition = { sonTeslimTarihi: 'asc' };

  // N+1 önleme: include ile kitap ve uye tek sorguda (B4), sayfalama (C3)
  const [totalCount, oduncler] = await Promise.all([
    prisma.odunc.count({ where: whereCondition }),
    prisma.odunc.findMany({
      where: whereCondition,
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: orderByCondition,
      include: {
        kitap: { select: { id: true, baslik: true, yazar: true, isbn: true } },
        uye: { select: { id: true, adSoyad: true, uyeNo: true, eposta: true } },
      },
    }),
  ]);

  return (
    <div className="space-y-6">
      {/* Üst Başlık & Yeni Ödünç Butonu */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <ArrowLeftRight className="w-6 h-6 text-amber-500" />
            <span>Ödünç Alma ve İade Takibi</span>
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Üyelerin kitap hareketlerini, son teslim tarihlerini ve iade durumlarını izleyin.
          </p>
        </div>
        <Link
          href="/oduncler/yeni"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm shadow transition self-start sm:self-auto"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Yeni Ödünç Ver</span>
        </Link>
      </div>

      {/* Arama ve Filtreleme Formu (C4) */}
      <form method="GET" className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-3 sm:space-y-0 sm:flex sm:items-center sm:gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            name="q"
            defaultValue={q}
            placeholder="Kitap başlığı, üye adı veya üye no ara..."
            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500 bg-slate-50/50"
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-400 hidden sm:inline" />
          <select
            name="durum"
            defaultValue={durum}
            className="w-full sm:w-44 py-2 px-3 text-sm rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500 bg-slate-50/50 text-slate-700 font-medium"
          >
            <option value="">Tüm Durumlar</option>
            <option value="AKTIF">● Aktif Ödünçler</option>
            <option value="GECIKTI">⚠️ Gecikmişler</option>
            <option value="IADE_EDILDI">✓ İade Edilenler</option>
          </select>
        </div>

        <select
          name="sirala"
          defaultValue={sirala}
          className="w-full sm:w-44 py-2 px-3 text-sm rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500 bg-slate-50/50 text-slate-700"
        >
          <option value="tarih_desc">Ödünç: Yeniden Eskiye</option>
          <option value="tarih_asc">Ödünç: Eskiden Yeniye</option>
          <option value="son_teslim_asc">Son Teslim Yaklaşan</option>
        </select>

        <button
          type="submit"
          className="w-full sm:w-auto px-4 py-2 bg-slate-900 text-white text-sm font-semibold rounded-lg hover:bg-slate-800 transition"
        >
          Uygula
        </button>

        {(q || durum || sirala !== 'tarih_desc') && (
          <Link
            href="/oduncler"
            className="w-full sm:w-auto text-center px-3 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900"
          >
            Sıfırla
          </Link>
        )}
      </form>

      {/* Ödünçler Tablosu (C1, E3, E4) */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        {oduncler.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <ArrowLeftRight className="w-12 h-12 text-slate-300 mx-auto" />
            <h3 className="text-base font-bold text-slate-700">Filtreye uygun ödünç kaydı bulunamadı</h3>
            <p className="text-sm text-slate-500 max-w-sm mx-auto">
              Arama kriterlerinizi değiştirebilir ya da yeni bir ödünç verme kaydı açabilirsiniz.
            </p>
            <Link
              href="/oduncler/yeni"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 text-white text-xs font-bold shadow hover:bg-emerald-500 mt-2"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>Yeni Ödünç Ver</span>
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-600">
              <thead className="bg-slate-50 text-xs uppercase font-semibold text-slate-500 border-b border-slate-100">
                <tr>
                  <th className="px-5 py-3.5">Kitap Bilgisi</th>
                  <th className="px-5 py-3.5">Üye Bilgisi</th>
                  <th className="px-5 py-3.5">Ödünç Tarihi</th>
                  <th className="px-5 py-3.5">Son Teslim</th>
                  <th className="px-5 py-3.5">Durum</th>
                  <th className="px-5 py-3.5 text-right">Eylemler</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {oduncler.map((odunc) => (
                  <tr key={odunc.id} className="hover:bg-slate-50/70 transition">
                    <td className="px-5 py-4">
                      <Link
                        href={`/kitaplar/${odunc.kitap.id}`}
                        className="font-bold text-slate-900 hover:text-amber-600 line-clamp-1"
                      >
                        {odunc.kitap.baslik}
                      </Link>
                      <span className="text-xs text-slate-400">{odunc.kitap.yazar}</span>
                    </td>
                    <td className="px-5 py-4">
                      <span className="font-semibold text-slate-800">{odunc.uye.adSoyad}</span>
                      <p className="text-xs text-slate-400 font-mono">{odunc.uye.uyeNo}</p>
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-500">
                      {new Date(odunc.oduncTarihi).toLocaleDateString('tr-TR')}
                    </td>
                    <td className="px-5 py-4 text-xs font-semibold text-slate-800">
                      {new Date(odunc.sonTeslimTarihi).toLocaleDateString('tr-TR')}
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge durum={odunc.durum} />
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {odunc.durum !== 'IADE_EDILDI' && (
                          <IadeEtButton oduncId={odunc.id} />
                        )}

                        <Link
                          href={`/oduncler/${odunc.id}`}
                          className="p-1.5 rounded-md hover:bg-slate-100 text-slate-600 hover:text-indigo-600 transition"
                          title="Detay Görüntüle"
                        >
                          <Eye className="w-4 h-4" />
                        </Link>

                        <Link
                          href={`/oduncler/${odunc.id}/duzenle`}
                          className="p-1.5 rounded-md hover:bg-slate-100 text-slate-600 hover:text-amber-600 transition"
                          title="Düzenle"
                        >
                          <Edit3 className="w-4 h-4" />
                        </Link>

                        <ConfirmDeleteButton
                          itemId={odunc.id}
                          itemName={`${odunc.kitap.baslik} (${odunc.uye.adSoyad})`}
                          itemType="odunc"
                          onDelete={deleteOdunc}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Sayfalama (C3) */}
      <Pagination
        totalCount={totalCount}
        currentPage={page}
        pageSize={pageSize}
      />
    </div>
  );
}
