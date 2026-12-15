'use server';

import { revalidatePath } from 'next/cache';
import prisma from '@/lib/prisma';
import { kategoriSchema } from '@/lib/validations';

export async function createKategori(formData: FormData) {
  const rawData = {
    ad: formData.get('ad'),
    aciklama: formData.get('aciklama') || null,
  };

  const parsed = kategoriSchema.safeParse(rawData);
  if (!parsed.success) {
    return { success: false, errors: parsed.error.flatten().fieldErrors };
  }

  try {
    await prisma.kategori.create({
      data: parsed.data,
    });
    revalidatePath('/kategoriler');
    return { success: true };
  } catch (error: unknown) {
    if (typeof error === 'object' && error !== null && 'code' in error && error.code === 'P2002') {
      return { success: false, error: 'Bu kategori adı zaten mevcut.' };
    }
    return { success: false, error: 'Kategori eklenirken hata oluştu.' };
  }
}

export async function deleteKategori(id: string) {
  try {
    const booksCount = await prisma.kitap.count({
      where: { kategoriId: id },
    });

    if (booksCount > 0) {
      return {
        success: false,
        error: `Bu kategoriye bağlı ${booksCount} adet kitap bulunmaktadır. Önce kitapları siliniz veya başka kategoriye taşıyınız.`,
      };
    }

    await prisma.kategori.delete({ where: { id } });
    revalidatePath('/kategoriler');
    return { success: true };
  } catch {
    return { success: false, error: 'Kategori silinemedi.' };
  }
}
