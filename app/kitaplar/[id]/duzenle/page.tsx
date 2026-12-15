import { notFound } from 'next/navigation';
import prisma from '@/lib/prisma';
import KitapForm from '@/components/KitapForm';
import { updateKitap } from '@/app/actions/kitap-actions';


interface KitapDuzenlePageProps {
  params: Promise<{ id: string }>;
}

export const dynamic = 'force-dynamic';

export default async function KitapDuzenlePage({ params }: KitapDuzenlePageProps) {
  const { id } = await params;

  const [kitap, kategoriler] = await Promise.all([
    prisma.kitap.findUnique({
      where: { id },
    }),
    prisma.kategori.findMany({
      orderBy: { ad: 'asc' },
      select: { id: true, ad: true },
    }),
  ]);

  if (!kitap) {
    notFound();
  }

  const updateActionWithId = updateKitap.bind(null, id);

  return (
    <div className="py-4">
      <KitapForm
        kategoriler={kategoriler}
        action={updateActionWithId}
        initialData={kitap}
        isEdit
      />
    </div>
  );
}
