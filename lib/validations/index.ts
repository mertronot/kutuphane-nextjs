import { z } from 'zod';

export const kategoriSchema = z.object({
  ad: z
    .string()
    .min(2, 'Kategori adı en az 2 karakter olmalıdır')
    .max(100, 'Kategori adı en fazla 100 karakter olabilir'),
  aciklama: z
    .string()
    .max(500, 'Açıklama en fazla 500 karakter olabilir')
    .optional()
    .nullable(),
});

export const kitapSchema = z.object({
  baslik: z
    .string()
    .min(2, 'Kitap başlığı en az 2 karakter olmalıdır')
    .max(255, 'Kitap başlığı en fazla 255 karakter olabilir'),
  yazar: z
    .string()
    .min(2, 'Yazar adı en az 2 karakter olmalıdır')
    .max(150, 'Yazar adı en fazla 150 karakter olabilir'),
  isbn: z
    .string()
    .min(10, 'ISBN en az 10 karakter olmalıdır')
    .max(25, 'ISBN en fazla 25 karakter olabilir'),
  sayfaSayisi: z.coerce
    .number()
    .int('Sayfa sayısı tam sayı olmalıdır')
    .positive('Sayfa sayısı 0 dan büyük olmalıdır'),
  stokSayisi: z.coerce
    .number()
    .int('Stok sayısı tam sayı olmalıdır')
    .min(0, 'Stok sayısı negatif olamaz'),
  kategoriId: z
    .string()
    .min(1, 'Lütfen bir kategori seçiniz'),
});

export const uyeSchema = z.object({
  adSoyad: z
    .string()
    .min(3, 'Ad soyad en az 3 karakter olmalıdır')
    .max(150, 'Ad soyad en fazla 150 karakter olabilir'),
  eposta: z
    .string()
    .email('Geçerli bir e-posta adresi giriniz'),
  telefon: z
    .string()
    .min(10, 'Telefon numarası en az 10 karakter olmalıdır'),
  uyeNo: z
    .string()
    .min(3, 'Üye numarası en az 3 karakter olmalıdır'),
  aktifMi: z.coerce.boolean().default(true),
});

export const oduncOlusturSchema = z.object({
  kitapId: z
    .string()
    .min(1, 'Lütfen bir kitap seçiniz'),
  uyeId: z
    .string()
    .min(1, 'Lütfen bir üye seçiniz'),
  sonTeslimTarihi: z
    .string()
    .min(1, 'Son teslim tarihi zorunludur'),
  notlar: z.string().max(500, 'Not en fazla 500 karakter olabilir').optional().nullable(),
});

export const oduncGuncelleSchema = z.object({
  durum: z.enum(['AKTIF', 'IADE_EDILDI', 'GECIKTI']),
  sonTeslimTarihi: z.string().min(1, 'Son teslim tarihi zorunludur'),
  iadeTarihi: z.string().optional().nullable(),
  notlar: z.string().max(500, 'Not en fazla 500 karakter olabilir').optional().nullable(),
});

export type KategoriInput = z.infer<typeof kategoriSchema>;
export type KitapInput = z.infer<typeof kitapSchema>;
export type UyeInput = z.infer<typeof uyeSchema>;
export type OduncOlusturInput = z.infer<typeof oduncOlusturSchema>;
export type OduncGuncelleInput = z.infer<typeof oduncGuncelleSchema>;
