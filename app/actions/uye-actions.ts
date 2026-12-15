'use server';

import { revalidatePath } from 'next/cache';
import prisma from '@/lib/prisma';
import { uyeSchema } from '@/lib/validations';

export async function createUye(formData: FormData) {
  const rawData = {
    adSoyad: formData.get('adSoyad'),
    eposta: formData.get('eposta'),
    telefon: formData.get('telefon'),
    uyeNo: formData.get('uyeNo'),
    aktifMi: formData.get('aktifMi') === 'on' || formData.get('aktifMi') === 'true',
  };

  const parsed = uyeSchema.safeParse(rawData);
  if (!parsed.success) {
    return { success: false, errors: parsed.error.flatten().fieldErrors };
  }

  try {
    await prisma.uye.create({
      data: parsed.data,
    });
    revalidatePath('/uyeler');
    return { success: true };
  } catch (error: unknown) {
    if (typeof error === 'object' && error !== null && 'code' in error && error.code === 'P2002') {
      return { success: false, error: 'Bu e-posta veya üye numarası zaten kullanımda.' };
    }
    return { success: false, error: 'Üye eklenirken hata oluştu.' };
  }
}

export async function deleteUye(id: string) {
  try {
    const borrowingsCount = await prisma.odunc.count({
      where: { uyeId: id },
    });

    if (borrowingsCount > 0) {
      return {
        success: false,
        error: `Bu üyeye ait ${borrowingsCount} adet ödünç kaydı bulunmaktadır. Kayıt geçmişi silinemez.`,
      };
    }

    await prisma.uye.delete({ where: { id } });
    revalidatePath('/uyeler');
    return { success: true };
  } catch {
    return { success: false, error: 'Üye silinemedi.' };
  }
}
