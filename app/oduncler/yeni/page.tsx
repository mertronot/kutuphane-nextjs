import prisma from '@/lib/prisma';
import OduncForm from '@/components/OduncForm';
import { createOdunc } from '@/app/actions/odunc-actions';


interface YeniOduncPageProps {
  searchParams: Promise<{
    kitapId?: string;
    uyeId?: string;
  }>;
}

export const dynamic = 'force-dynamic';

export default async function YeniOduncPage({ searchParams }: YeniOduncPageProps) {
  const { kitapId, uyeId } = await searchParams;

  const [kitaplar, uyeler] = await Promise.all([
    prisma.kitap.findMany({
      orderBy: { baslik: 'asc' },
      select: {
        id: true,
        baslik: true,
        stokSayisi: true,
        kategori: { select: { ad: true } },
      },
    }),
    prisma.uye.findMany({
      orderBy: { adSoyad: 'asc' },
      select: {
        id: true,
        adSoyad: true,
        uyeNo: true,
        aktifMi: true,
        _count: {
          select: {
            oduncler: {
              where: { durum: { in: ['AKTIF', 'GECIKTI'] } },
            },
          },
        },
      },
    }),
  ]);

  return (
    <div className="py-4">
      <OduncForm
        kitaplar={kitaplar}
        uyeler={uyeler}
        action={createOdunc}
        defaultKitapId={kitapId}
        defaultUyeId={uyeId}
      />
    </div>
  );
}
