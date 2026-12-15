import Link from 'next/link';
import { notFound } from 'next/navigation';
import prisma from '@/lib/prisma';
import { deleteOdunc } from '@/app/actions/odunc-actions';
import ConfirmDeleteButton from '@/components/ConfirmDeleteButton';
import StatusBadge from '@/components/StatusBadge';
import IadeEtButton from '@/components/IadeEtButton';
import { isBorrowOverdue } from '@/lib/rules/borrow-rules';
import { ArrowLeft, BookOpen, User, Calendar, Edit3, Clock, AlertTriangle } from 'lucide-react';


interface OduncDetayPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ mesaj?: string }>;
}

export const dynamic = 'force-dynamic';

export default async function OduncDetayPage({ params, searchParams }: OduncDetayPageProps) {
  const { id } = await params;
  const { mesaj } = await searchParams;

  // C6: Detay sayfası ilişkili kayıtları gösteriyor (Kitap + Kategori ve Uye bilgileri)
  const odunc = await prisma.odunc.findUnique({
    where: { id },
    include: {
      kitap: {
        include: { kategori: true },
      },
      uye: true,
    },
  });

  if (!odunc) {
    notFound();
  }

  const gecikmisMi = isBorrowOverdue(odunc.sonTeslimTarihi, odunc.iadeTarihi);

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Üst Navigasyon & Eylemler */}
      <div className="flex items-center justify-between">
        <Link
          href="/oduncler"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Ödünç Listesine Geri Dön</span>
        </Link>

        <div className="flex items-center gap-2">
          {odunc.durum !== 'IADE_EDILDI' && (
            <IadeEtButton oduncId={odunc.id} />
          )}

          <Link
            href={`/oduncler/${odunc.id}/duzenle`}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-sm transition"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Düzenle</span>
          </Link>

          <ConfirmDeleteButton
            itemId={odunc.id}
            itemName={`${odunc.kitap.baslik} (${odunc.uye.adSoyad})`}
            itemType="odunc"
            onDelete={deleteOdunc}
          />
        </div>
      </div>

      {mesaj === 'odunc_guncellendi' && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-sm font-medium">
          ✓ Ödünç kaydı ve teslim durumu başarıyla güncellendi.
        </div>
      )}

      {/* Durum Özeti Başlık Kartı */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">Ödünç Kaydı #ID</span>
            <span className="font-mono text-xs text-slate-600">{odunc.id}</span>
          </div>
          <div>
            <StatusBadge durum={odunc.durum} />
          </div>
        </div>

        {gecikmisMi && (
          <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-xs sm:text-sm font-semibold flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 shrink-0 text-rose-600" />
            <span>
              Dikkat: Bu kitabın son teslim tarihi ({new Date(odunc.sonTeslimTarihi).toLocaleDateString('tr-TR')}) geçmiştir ve henüz iadesi yapılmamıştır!
            </span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 text-sm">
          <div className="space-y-1">
            <span className="text-xs text-slate-400 flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" /> Ödünç Verilme Tarihi
            </span>
            <p className="font-semibold text-slate-800">{new Date(odunc.oduncTarihi).toLocaleDateString('tr-TR')}</p>
          </div>
          <div className="space-y-1">
            <span className="text-xs text-slate-400 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" /> Son Teslim Tarihi
            </span>
            <p className="font-semibold text-slate-800">{new Date(odunc.sonTeslimTarihi).toLocaleDateString('tr-TR')}</p>
          </div>
          <div className="space-y-1">
            <span className="text-xs text-slate-400 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" /> İade Edilme Tarihi
            </span>
            <p className="font-semibold text-slate-800">
              {odunc.iadeTarihi ? new Date(odunc.iadeTarihi).toLocaleDateString('tr-TR') : 'Henüz İade Edilmedi'}
            </p>
          </div>
        </div>

        {odunc.notlar && (
          <div className="pt-4 border-t border-slate-100">
            <span className="text-xs font-semibold text-slate-500 block mb-1">İşlem Notları:</span>
            <p className="text-sm text-slate-700 bg-slate-50 p-3 rounded-lg border border-slate-100">{odunc.notlar}</p>
          </div>
        )}
      </div>

      {/* İlişkili Varlıklar Kartları (C6) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {/* Kitap Bilgisi */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100 text-slate-900 font-bold">
            <BookOpen className="w-5 h-5 text-amber-500" />
            <h2>Ödünç Alınan Kitap</h2>
          </div>
          <div className="space-y-2 text-sm">
            <h3 className="text-base font-bold text-slate-900">{odunc.kitap.baslik}</h3>
            <p className="text-slate-600 font-medium">Yazar: {odunc.kitap.yazar}</p>
            <p className="text-xs text-slate-400">Kategori: <span className="text-slate-700 font-semibold">{odunc.kitap.kategori.ad}</span></p>
            <p className="text-xs text-slate-400">ISBN: <span className="font-mono text-slate-700">{odunc.kitap.isbn}</span></p>
            <p className="text-xs text-slate-400">Mevcut Raf Stoku: <span className="text-emerald-600 font-bold">{odunc.kitap.stokSayisi} adet</span></p>
          </div>
          <div className="pt-2">
            <Link
              href={`/kitaplar/${odunc.kitap.id}`}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-800"
            >
              Kitabın Tam Sayfasına Git &rarr;
            </Link>
          </div>
        </div>

        {/* Üye Bilgisi */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100 text-slate-900 font-bold">
            <User className="w-5 h-5 text-blue-500" />
            <h2>Ödünç Alan Üye</h2>
          </div>
          <div className="space-y-2 text-sm">
            <h3 className="text-base font-bold text-slate-900">{odunc.uye.adSoyad}</h3>
            <p className="text-xs text-slate-400">Üye No: <span className="font-mono text-slate-700 font-bold">{odunc.uye.uyeNo}</span></p>
            <p className="text-xs text-slate-400">E-Posta: <span className="text-slate-700">{odunc.uye.eposta}</span></p>
            <p className="text-xs text-slate-400">Telefon: <span className="text-slate-700">{odunc.uye.telefon}</span></p>
            <p className="text-xs text-slate-400">
              Üyelik Durumu:{' '}
              {odunc.uye.aktifMi ? (
                <span className="text-emerald-600 font-semibold">Aktif Üye</span>
              ) : (
                <span className="text-rose-600 font-semibold">Pasif Üye</span>
              )}
            </p>
          </div>
          <div className="pt-2">
            <Link
              href="/oduncler"
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-800"
            >
              Bu Üyenin Diğer Ödünçleri &rarr;
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
