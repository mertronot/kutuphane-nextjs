import Link from 'next/link';
import prisma from '@/lib/prisma';
import { deleteKitap } from '@/app/actions/kitap-actions';
import ConfirmDeleteButton from '@/components/ConfirmDeleteButton';
import Pagination from '@/components/Pagination';
import { Prisma } from '@prisma/client';
import { BookOpen, PlusCircle, Search, Filter, Eye, Edit3 } from 'lucide-react';


interface KitaplarPageProps {
  searchParams: Promise<{
    q?: string;
    kategoriId?: string;
    sirala?: string;
    page?: string;
  }>;
}

export const dynamic = 'force-dynamic';

export default async function KitaplarPage({ searchParams }: KitaplarPageProps) {
  const params = await searchParams;
  const q = params.q?.trim() || '';
  const kategoriId = params.kategoriId || '';
  const sirala = params.sirala || 'yeni';
  const requestedPage = Number(params.page);
  const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 && requestedPage <= 1000000 ? requestedPage : 1;
  const pageSize = 6;

  // Filtreleme koşulları (C4: En az bir listede arama ya da filtre)
  const whereCondition: Prisma.KitapWhereInput = {};
  if (q) {
    whereCondition.OR = [
      { baslik: { contains: q } },
      { yazar: { contains: q } },
      { isbn: { contains: q } },
    ];
  }
  if (kategoriId) {
    whereCondition.kategoriId = kategoriId;
  }

  // Sıralama (C3: Liste sayfasında sıralama orderBy)
  let orderByCondition: Prisma.KitapOrderByWithRelationInput = { createdAt: 'desc' };
  if (sirala === 'baslik_asc') orderByCondition = { baslik: 'asc' };
  if (sirala === 'baslik_desc') orderByCondition = { baslik: 'desc' };
  if (sirala === 'stok_desc') orderByCondition = { stokSayisi: 'desc' };

  // N+1 önleme: include ile kategoriyi tek sorguda getir (B4), sayfalama skip/take (C3)
  const [totalCount, kitaplar, kategoriler] = await Promise.all([
    prisma.kitap.count({ where: whereCondition }),
    prisma.kitap.findMany({
      where: whereCondition,
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: orderByCondition,
      include: {
        kategori: { select: { id: true, ad: true } },
        _count: {
          select: {
            oduncler: { where: { durum: { in: ['AKTIF', 'GECIKTI'] } } },
          },
        },
      },
    }),
    prisma.kategori.findMany({ orderBy: { ad: 'asc' } }),
  ]);

  return (
    <div className="space-y-6">
      {/* Üst Başlık & Yeni Ekle Butonu */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-amber-500" />
            <span>Kütüphane Kitap Kataloğu</span>
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Envanterdeki tüm eserleri listeleyin, filtreleyin ve yönetin.
          </p>
        </div>
        <Link
          href="/kitaplar/yeni"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm shadow transition self-start sm:self-auto"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Yeni Kitap Ekle</span>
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
            placeholder="Kitap adı, yazar veya ISBN ara..."
            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500 bg-slate-50/50"
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-400 hidden sm:inline" />
          <select
            name="kategoriId"
            defaultValue={kategoriId}
            className="w-full sm:w-48 py-2 px-3 text-sm rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500 bg-slate-50/50 text-slate-700"
          >
            <option value="">Tüm Kategoriler</option>
            {kategoriler.map((kat) => (
              <option key={kat.id} value={kat.id}>
                {kat.ad}
              </option>
            ))}
          </select>
        </div>

        <select
          name="sirala"
          defaultValue={sirala}
          className="w-full sm:w-40 py-2 px-3 text-sm rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500 bg-slate-50/50 text-slate-700"
        >
          <option value="yeni">En Yeniler</option>
          <option value="baslik_asc">Başlık (A-Z)</option>
          <option value="baslik_desc">Başlık (Z-A)</option>
          <option value="stok_desc">En Çok Stok</option>
        </select>

        <button
          type="submit"
          className="w-full sm:w-auto px-4 py-2 bg-slate-900 text-white text-sm font-semibold rounded-lg hover:bg-slate-800 transition"
        >
          Filtrele
        </button>

        {(q || kategoriId || sirala !== 'yeni') && (
          <Link
            href="/kitaplar"
            className="w-full sm:w-auto text-center px-3 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900"
          >
            Sıfırla
          </Link>
        )}
      </form>

      {/* Kitaplar Kart / Liste Izgarası */}
      {kitaplar.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center space-y-3">
          <BookOpen className="w-12 h-12 text-slate-300 mx-auto" />
          <h3 className="text-base font-bold text-slate-700">Aramanızla eşleşen kitap bulunamadı</h3>
          <p className="text-sm text-slate-500 max-w-sm mx-auto">
            Farklı anahtar kelimeler deneyebilir veya yeni bir kitap ekleyebilirsiniz.
          </p>
          <Link
            href="/kitaplar/yeni"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-amber-500 text-slate-950 text-xs font-bold shadow hover:bg-amber-400 mt-2"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>İlk Kitabı Ekle</span>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {kitaplar.map((kitap) => {
            const aktifOduncSayisi = kitap._count.oduncler;
            return (
              <div
                key={kitap.id}
                className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 flex flex-col justify-between hover:border-amber-300 hover:shadow-md transition"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-700 border border-slate-200">
                      {kitap.kategori.ad}
                    </span>
                    {kitap.stokSayisi > 0 ? (
                      <span className="inline-flex items-center text-xs font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">
                        Stok: {kitap.stokSayisi}
                      </span>
                    ) : (
                      <span className="inline-flex items-center text-xs font-semibold text-rose-600 bg-rose-50 px-2 py-0.5 rounded">
                        Stok Tükendi
                      </span>
                    )}
                  </div>

                  <h3 className="text-base font-bold text-slate-900 leading-snug line-clamp-2">
                    {kitap.baslik}
                  </h3>

                  <p className="text-sm text-slate-600 font-medium">
                    {kitap.yazar}
                  </p>

                  <div className="pt-2 text-xs text-slate-400 space-y-1">
                    <p>ISBN: <span className="font-mono text-slate-600">{kitap.isbn}</span></p>
                    <p>Sayfa: <span className="text-slate-600">{kitap.sayfaSayisi}</span></p>
                    {aktifOduncSayisi > 0 && (
                      <p className="text-blue-600 font-medium">
                        ● {aktifOduncSayisi} adet ödünçte
                      </p>
                    )}
                  </div>
                </div>

                {/* Alt Aksiyon Butonları (C1, C5) */}
                <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                  <Link
                    href={`/kitaplar/${kitap.id}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Detay</span>
                  </Link>

                  <div className="flex items-center gap-2">
                    <Link
                      href={`/kitaplar/${kitap.id}/duzenle`}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md border border-slate-200 text-slate-700 hover:bg-slate-50 transition"
                    >
                      <Edit3 className="w-3 h-3" />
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
              </div>
            );
          })}
        </div>
      )}

      {/* Sayfalama (C3) */}
      <Pagination
        totalCount={totalCount}
        currentPage={page}
        pageSize={pageSize}
      />
    </div>
  );
}
