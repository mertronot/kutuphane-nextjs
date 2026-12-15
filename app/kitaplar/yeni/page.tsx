import prisma from '@/lib/prisma';
import KitapForm from '@/components/KitapForm';
import { createKitap } from '@/app/actions/kitap-actions';


export const dynamic = 'force-dynamic';

export default async function YeniKitapPage() {
  const kategoriler = await prisma.kategori.findMany({
    orderBy: { ad: 'asc' },
    select: { id: true, ad: true },
  });

  return (
    <div className="py-4">
      <KitapForm kategoriler={kategoriler} action={createKitap} />
    </div>
  );
}
