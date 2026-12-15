'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { Prisma } from '@prisma/client';
import prisma from '@/lib/prisma';
import { oduncOlusturSchema, oduncGuncelleSchema } from '@/lib/validations';
import { canBorrowBook, canMemberBorrow } from '@/lib/rules/borrow-rules';

export type ActionState = {
  success?: boolean;
  message?: string;
  errors?: Record<string, string[]>;
  fieldValues?: Record<string, string>;
};

export async function createOdunc(prevState: ActionState | null, formData: FormData): Promise<ActionState> {
  const rawData: Record<string, string> = {
    kitapId: String(formData.get('kitapId') ?? ''),
    uyeId: String(formData.get('uyeId') ?? ''),
    sonTeslimTarihi: String(formData.get('sonTeslimTarihi') ?? ''),
    notlar: String(formData.get('notlar') ?? ''),
  };

  const parsed = oduncOlusturSchema.safeParse(rawData);
  if (!parsed.success) {
    return {
      success: false,
      message: 'Lütfen formdaki eksik alanları doldurunuz.',
      errors: parsed.error.flatten().fieldErrors,
      fieldValues: rawData,
    };
  }

  // 1. Kitap Kontrolü ve İş Kuralı 1 (Stok Denetimi)
  const kitap = await prisma.kitap.findUnique({
    where: { id: parsed.data.kitapId },
  });

  if (!kitap) {
    return {
      success: false,
      message: 'Seçilen kitap bulunamadı.',
      fieldValues: rawData,
    };
  }

  const stokKurali = canBorrowBook(kitap.stokSayisi);
  if (!stokKurali.allowed) {
    return {
      success: false,
      message: stokKurali.reason,
      errors: { kitapId: [stokKurali.reason || 'Stok yetersiz'] },
      fieldValues: rawData,
    };
  }

  // 2. Üye Kontrolü ve İş Kuralı 2 (Üye Durumu ve Aktif Ödünç Limiti)
  const uye = await prisma.uye.findUnique({
    where: { id: parsed.data.uyeId },
  });

  if (!uye) {
    return {
      success: false,
      message: 'Seçilen üye bulunamadı.',
      fieldValues: rawData,
    };
  }

  const activeBorrowingsCount = await prisma.odunc.count({
    where: {
      uyeId: uye.id,
      durum: { in: ['AKTIF', 'GECIKTI'] },
    },
  });

  const uyeKurali = canMemberBorrow(uye.aktifMi, activeBorrowingsCount);
  if (!uyeKurali.allowed) {
    return {
      success: false,
      message: uyeKurali.reason,
      errors: { uyeId: [uyeKurali.reason || 'Üye kuralı ihlali'] },
      fieldValues: rawData,
    };
  }

  // 3. Atomik İşlem: Ödünç kaydı aç ve kitap stokunu 1 eksilt
  try {
    await prisma.$transaction([
      prisma.odunc.create({
        data: {
          kitapId: parsed.data.kitapId,
          uyeId: parsed.data.uyeId,
          sonTeslimTarihi: new Date(parsed.data.sonTeslimTarihi),
          notlar: parsed.data.notlar || null,
          durum: 'AKTIF',
        },
      }),
      prisma.kitap.update({
        where: { id: parsed.data.kitapId },
        data: { stokSayisi: { decrement: 1 } },
      }),
    ]);
  } catch (error) {
    console.error('Ödünç oluşturma hatası:', error);
    return {
      success: false,
      message: 'Ödünç kaydı açılırken bir hata oluştu.',
      fieldValues: rawData,
    };
  }

  revalidatePath('/oduncler');
  revalidatePath('/kitaplar');
  revalidatePath('/');
  redirect('/oduncler?mesaj=odunc_verildi');
}

export async function iadeEtOdunc(id: string): Promise<{ success: boolean; error?: string }> {
  try {
    const odunc = await prisma.odunc.findUnique({
      where: { id },
    });

    if (!odunc) {
      return { success: false, error: 'Ödünç kaydı bulunamadı.' };
    }

    if (odunc.durum === 'IADE_EDILDI') {
      return { success: false, error: 'Bu kitap zaten iade edilmiş durumdadır.' };
    }

    // Atomik işlem: İade durumuna al ve kitap stokunu 1 artır
    await prisma.$transaction([
      prisma.odunc.update({
        where: { id },
        data: {
          durum: 'IADE_EDILDI',
          iadeTarihi: new Date(),
        },
      }),
      prisma.kitap.update({
        where: { id: odunc.kitapId },
        data: {
          stokSayisi: { increment: 1 },
        },
      }),
    ]);

    revalidatePath('/oduncler');
    revalidatePath(`/oduncler/${id}`);
    revalidatePath('/kitaplar');
    revalidatePath(`/kitaplar/${odunc.kitapId}`);
    revalidatePath('/');
    return { success: true };
  } catch (error) {
    console.error('İade etme hatası:', error);
    return { success: false, error: 'İade işlemi gerçekleştirilemedi.' };
  }
}

export async function updateOdunc(
  id: string,
  prevState: ActionState | null,
  formData: FormData
): Promise<ActionState> {
  const rawData: Record<string, string> = {
    durum: String(formData.get('durum') ?? ''),
    sonTeslimTarihi: String(formData.get('sonTeslimTarihi') ?? ''),
    iadeTarihi: String(formData.get('iadeTarihi') ?? ''),
    notlar: String(formData.get('notlar') ?? ''),
  };

  const parsed = oduncGuncelleSchema.safeParse(rawData);
  if (!parsed.success) {
    return {
      success: false,
      message: 'Lütfen formu geçerli değerlerle doldurunuz.',
      errors: parsed.error.flatten().fieldErrors,
      fieldValues: rawData,
    };
  }

  try {
    const mevcut = await prisma.odunc.findUnique({ where: { id } });
    if (!mevcut) {
      return { success: false, message: 'Kayıt bulunamadı.', fieldValues: rawData };
    }

    // Durum değişimi stok senkronizasyonu
    const oncekiAktifMi = mevcut.durum === 'AKTIF' || mevcut.durum === 'GECIKTI';
    const yeniAktifMi = parsed.data.durum === 'AKTIF' || parsed.data.durum === 'GECIKTI';

    const updates: Prisma.PrismaPromise<unknown>[] = [
      prisma.odunc.update({
        where: { id },
        data: {
          durum: parsed.data.durum,
          sonTeslimTarihi: new Date(parsed.data.sonTeslimTarihi),
          iadeTarihi: parsed.data.iadeTarihi ? new Date(parsed.data.iadeTarihi) : null,
          notlar: parsed.data.notlar || null,
        },
      }),
    ];

    if (oncekiAktifMi && !yeniAktifMi) {
      updates.push(
        prisma.kitap.update({
          where: { id: mevcut.kitapId },
          data: { stokSayisi: { increment: 1 } },
        })
      );
    } else if (!oncekiAktifMi && yeniAktifMi) {
      updates.push(
        prisma.kitap.update({
          where: { id: mevcut.kitapId },
          data: { stokSayisi: { decrement: 1 } },
        })
      );
    }

    await prisma.$transaction(updates);
  } catch (error) {
    console.error('Ödünç güncelleme hatası:', error);
    return {
      success: false,
      message: 'Ödünç bilgileri güncellenirken bir hata oluştu.',
      fieldValues: rawData,
    };
  }

  revalidatePath('/oduncler');
  revalidatePath(`/oduncler/${id}`);
  revalidatePath('/kitaplar');
  revalidatePath('/');
  redirect(`/oduncler/${id}?mesaj=odunc_guncellendi`);
}

export async function deleteOdunc(id: string): Promise<{ success: boolean; error?: string }> {
  try {
    const odunc = await prisma.odunc.findUnique({
      where: { id },
    });

    if (!odunc) {
      return { success: false, error: 'Ödünç kaydı bulunamadı.' };
    }

    if (odunc.durum === 'AKTIF' || odunc.durum === 'GECIKTI') {
      await prisma.$transaction([
        prisma.odunc.delete({ where: { id } }),
        prisma.kitap.update({
          where: { id: odunc.kitapId },
          data: { stokSayisi: { increment: 1 } },
        }),
      ]);
    } else {
      await prisma.odunc.delete({ where: { id } });
    }

    revalidatePath('/oduncler');
    revalidatePath('/kitaplar');
    revalidatePath('/');
    return { success: true };
  } catch (error) {
    console.error('Ödünç silme hatası:', error);
    return { success: false, error: 'Ödünç kaydı silinemedi.' };
  }
}
