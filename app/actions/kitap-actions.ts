'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import prisma from '@/lib/prisma';
import { kitapSchema } from '@/lib/validations';
import { canDeleteBook } from '@/lib/rules/borrow-rules';

export type ActionState = {
  success?: boolean;
  message?: string;
  errors?: Record<string, string[]>;
  fieldValues?: Record<string, string>;
};

export async function createKitap(prevState: ActionState | null, formData: FormData): Promise<ActionState> {
  const rawData: Record<string, string> = {
    baslik: String(formData.get('baslik') ?? ''),
    yazar: String(formData.get('yazar') ?? ''),
    isbn: String(formData.get('isbn') ?? ''),
    sayfaSayisi: String(formData.get('sayfaSayisi') ?? ''),
    stokSayisi: String(formData.get('stokSayisi') ?? ''),
    kategoriId: String(formData.get('kategoriId') ?? ''),
  };

  const parsed = kitapSchema.safeParse(rawData);
  if (!parsed.success) {
    return {
      success: false,
      message: 'Lütfen formdaki hataları düzeltiniz.',
      errors: parsed.error.flatten().fieldErrors,
      fieldValues: rawData,
    };
  }

  // ISBN mükerrerlik kontrolü
  const existingIsbn = await prisma.kitap.findUnique({
    where: { isbn: parsed.data.isbn },
  });

  if (existingIsbn) {
    return {
      success: false,
      message: 'Bu ISBN numarası ile kayıtlı başka bir kitap zaten mevcut.',
      errors: { isbn: ['Bu ISBN numarası ile başka bir kitap kayıtlıdır.'] },
      fieldValues: rawData,
    };
  }

  try {
    await prisma.kitap.create({
      data: parsed.data,
    });
  } catch (error) {
    console.error('Kitap oluşturma hatası:', error);
    return {
      success: false,
      message: 'Kitap kaydedilirken veritabanı hatası oluştu.',
      fieldValues: rawData,
    };
  }

  revalidatePath('/kitaplar');
  revalidatePath('/');
  redirect('/kitaplar?mesaj=kitap_eklendi');
}

export async function updateKitap(
  id: string,
  prevState: ActionState | null,
  formData: FormData
): Promise<ActionState> {
  const rawData: Record<string, string> = {
    baslik: String(formData.get('baslik') ?? ''),
    yazar: String(formData.get('yazar') ?? ''),
    isbn: String(formData.get('isbn') ?? ''),
    sayfaSayisi: String(formData.get('sayfaSayisi') ?? ''),
    stokSayisi: String(formData.get('stokSayisi') ?? ''),
    kategoriId: String(formData.get('kategoriId') ?? ''),
  };

  const parsed = kitapSchema.safeParse(rawData);
  if (!parsed.success) {
    return {
      success: false,
      message: 'Lütfen formdaki hataları düzeltiniz.',
      errors: parsed.error.flatten().fieldErrors,
      fieldValues: rawData,
    };
  }

  // Kendi haricinde aynı ISBN'e sahip kitap kontrolü
  const conflict = await prisma.kitap.findFirst({
    where: {
      isbn: parsed.data.isbn,
      NOT: { id },
    },
  });

  if (conflict) {
    return {
      success: false,
      message: 'Bu ISBN numarası başka bir kitap tarafından kullanılmaktadır.',
      errors: { isbn: ['ISBN başka bir kitaba aittir.'] },
      fieldValues: rawData,
    };
  }

  try {
    await prisma.kitap.update({
      where: { id },
      data: parsed.data,
    });
  } catch (error) {
    console.error('Kitap güncelleme hatası:', error);
    return {
      success: false,
      message: 'Kitap güncellenirken bir hata oluştu.',
      fieldValues: rawData,
    };
  }

  revalidatePath('/kitaplar');
  revalidatePath(`/kitaplar/${id}`);
  revalidatePath('/');
  redirect(`/kitaplar/${id}?mesaj=kitap_guncellendi`);
}

export async function deleteKitap(id: string): Promise<{ success: boolean; error?: string }> {
  try {
    // İş Kuralı 4: Aktif ödünç kaydı var mı kontrolü
    const activeBorrowingsCount = await prisma.odunc.count({
      where: {
        kitapId: id,
        durum: { in: ['AKTIF', 'GECIKTI'] },
      },
    });

    const ruleResult = canDeleteBook(activeBorrowingsCount);
    if (!ruleResult.allowed) {
      return { success: false, error: ruleResult.reason };
    }

    // Geçmiş tamamlanmış ödünçler varsa ilişkisel bütünlüğü korumak için kontrol et
    const totalBorrowingsCount = await prisma.odunc.count({
      where: { kitapId: id },
    });

    if (totalBorrowingsCount > 0) {
      return {
        success: false,
        error: 'Bu kitaba ait geçmiş ödünç kayıtları bulunmaktadır. Sistem arşiv bütünlüğünü korumaktadır.',
      };
    }

    await prisma.kitap.delete({
      where: { id },
    });

    revalidatePath('/kitaplar');
    revalidatePath('/');
    return { success: true };
  } catch (error) {
    console.error('Kitap silme hatası:', error);
    return { success: false, error: 'Kitap silinemedi. Lütfen tekrar deneyiniz.' };
  }
}
