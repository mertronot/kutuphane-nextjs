import { describe, it, expect } from 'vitest';
import {
  kategoriSchema,
  kitapSchema,
  uyeSchema,
  oduncOlusturSchema,
} from '../lib/validations';

describe('Zod Doğrulama Şemaları Testleri (lib/validations)', () => {
  describe('Kategori Doğrulama Şeması (kategoriSchema)', () => {
    it('Geçerli bir kategori verisini başarıyla doğrulamalıdır', () => {
      const validData = { ad: 'Edebiyat', aciklama: 'Roman ve şiir kitapları' };
      const parsed = kategoriSchema.safeParse(validData);
      expect(parsed.success).toBe(true);
    });

    it('Kategori adı 2 karakterden kısa olduğunda hata vermelidir', () => {
      const invalidData = { ad: 'A' };
      const parsed = kategoriSchema.safeParse(invalidData);
      expect(parsed.success).toBe(false);
      if (!parsed.success) {
        expect(parsed.error.flatten().fieldErrors.ad).toBeDefined();
      }
    });
  });

  describe('Kitap Doğrulama Şeması (kitapSchema)', () => {
    it('Geçerli bir kitap verisini başarıyla doğrulamalıdır', () => {
      const validKitap = {
        baslik: 'Tutunamayanlar',
        yazar: 'Oğuz Atay',
        isbn: '9789754700114',
        sayfaSayisi: 724,
        stokSayisi: 3,
        kategoriId: 'clx1234567890',
      };
      const parsed = kitapSchema.safeParse(validKitap);
      expect(parsed.success).toBe(true);
    });

    it('Stok sayısı negatif girildiğinde hata vermelidir', () => {
      const invalidKitap = {
        baslik: 'Saatleri Ayarlama Enstitüsü',
        yazar: 'Ahmet Hamdi Tanpınar',
        isbn: '9789759955830',
        sayfaSayisi: 382,
        stokSayisi: -2,
        kategoriId: 'clx1234567890',
      };
      const parsed = kitapSchema.safeParse(invalidKitap);
      expect(parsed.success).toBe(false);
      if (!parsed.success) {
        expect(parsed.error.flatten().fieldErrors.stokSayisi).toBeDefined();
      }
    });

    it('ISBN ve kategoriId eksik olduğunda hata vermelidir', () => {
      const missingData = {
        baslik: 'Deneme Kitap',
        yazar: 'Yazar Adı',
        sayfaSayisi: 100,
        stokSayisi: 1,
      };
      const parsed = kitapSchema.safeParse(missingData);
      expect(parsed.success).toBe(false);
    });
  });

  describe('Üye Doğrulama Şeması (uyeSchema)', () => {
    it('Geçerli e-posta ve üye no ile doğrulamadan geçmelidir', () => {
      const validUye = {
        adSoyad: 'Ali Veli',
        eposta: 'ali.veli@bto303.edu.tr',
        telefon: '05551112233',
        uyeNo: 'UYE-2001',
        aktifMi: true,
      };
      const parsed = uyeSchema.safeParse(validUye);
      expect(parsed.success).toBe(true);
    });

    it('Geçersiz e-posta formatında hata vermelidir', () => {
      const invalidUye = {
        adSoyad: 'Ali Veli',
        eposta: 'gecersiz-eposta',
        telefon: '05551112233',
        uyeNo: 'UYE-2001',
      };
      const parsed = uyeSchema.safeParse(invalidUye);
      expect(parsed.success).toBe(false);
      if (!parsed.success) {
        expect(parsed.error.flatten().fieldErrors.eposta).toBeDefined();
      }
    });
  });

  describe('Ödünç Oluşturma Doğrulama Şeması (oduncOlusturSchema)', () => {
    it('Kitap, üye ve son teslim tarihi seçildiğinde doğrulamadan geçmelidir', () => {
      const validOdunc = {
        kitapId: 'kitap-1',
        uyeId: 'uye-1',
        sonTeslimTarihi: '2026-11-01',
        notlar: 'Ders çalışması',
      };
      const parsed = oduncOlusturSchema.safeParse(validOdunc);
      expect(parsed.success).toBe(true);
    });
  });
});
