import { notFound } from 'next/navigation';
import prisma from '@/lib/prisma';
import OduncDuzenleForm from '@/components/OduncDuzenleForm';
import { updateOdunc } from '@/app/actions/odunc-actions';


interface OduncDuzenlePageProps {
  params: Promise<{ id: string }>;
}

export const dynamic = 'force-dynamic';

export default async function OduncDuzenlePage({ params }: OduncDuzenlePageProps) {
  const { id } = await params;

  const odunc = await prisma.odunc.findUnique({
    where: { id },
    include: {
      kitap: true,
      uye: true,
    },
  });

  if (!odunc) {
    notFound();
  }

  const updateActionWithId = updateOdunc.bind(null, id);

  return (
    <div className="py-4">
      <OduncDuzenleForm
        odunc={odunc}
        action={updateActionWithId}
      />
    </div>
  );
}
