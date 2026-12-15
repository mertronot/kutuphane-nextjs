import { describe, it, expect } from 'vitest';
import {
  canBorrowBook,
  canMemberBorrow,
  isBorrowOverdue,
  canDeleteBook,
  calculateDueDate,
} from '../lib/rules/borrow-rules';

describe('Konsepte Özgü Saf İş Kuralları Testleri (lib/rules)', () => {
  describe('İş Kuralı 1: canBorrowBook (Stok Denetimi)', () => {
    it('Stok sayısı 0 ise ödünç verme işlemi engellenmelidir', () => {
      const result = canBorrowBook(0);
      expect(result.allowed).toBe(false);
      expect(result.reason).toContain('stoku tükenmiştir');
    });

    it('Stok sayısı negatif bir değer ise engellenmelidir', () => {
      const result = canBorrowBook(-1);
      expect(result.allowed).toBe(false);
    });

    it('Stok sayısı 1 veya daha fazla ise ödünç vermeye izin verilmelidir', () => {
      const result1 = canBorrowBook(1);
      expect(result1.allowed).toBe(true);

      const result5 = canBorrowBook(5);
      expect(result5.allowed).toBe(true);
    });
  });

  describe('İş Kuralı 2: canMemberBorrow (Üye Durumu ve Aktif Ödünç Limiti)', () => {
    it('Pasif durumda olan üye (aktifMi = false) yeni kitap ödünç alamaz', () => {
      const result = canMemberBorrow(false, 0);
      expect(result.allowed).toBe(false);
      expect(result.reason).toContain('pasif');
    });

    it('Aktif ödünç sayısı 3 veya daha fazla olan üye limit dolduğu için ödünç alamaz', () => {
      const resultLimit = canMemberBorrow(true, 3);
      expect(resultLimit.allowed).toBe(false);
      expect(resultLimit.reason).toContain('en fazla 3 adet');

      const resultOverLimit = canMemberBorrow(true, 4);
      expect(resultOverLimit.allowed).toBe(false);
    });

    it('Üye aktif ve ödünç sayısı 3 ten az ise ödünç alabilir', () => {
      const result0 = canMemberBorrow(true, 0);
      expect(result0.allowed).toBe(true);

      const result2 = canMemberBorrow(true, 2);
      expect(result2.allowed).toBe(true);
    });
  });

  describe('İş Kuralı 3: isBorrowOverdue (Gecikmiş Teslim Denetimi)', () => {
    it('Teslim tarihi geçmiş ve iade edilmemiş ödünç kaydı gecikmiş sayılmalıdır', () => {
      const bugun = new Date('2026-10-19T10:00:00Z');
      const dun = new Date('2026-10-18T10:00:00Z');
      expect(isBorrowOverdue(dun, null, bugun)).toBe(true);
    });

    it('Teslim tarihi gelecekte olan ödünç kaydı gecikmiş sayılmamalıdır', () => {
      const bugun = new Date('2026-10-19T10:00:00Z');
      const yarin = new Date('2026-10-20T10:00:00Z');
      expect(isBorrowOverdue(yarin, null, bugun)).toBe(false);
    });

    it('Kitap iade edilmişse (iadeTarihi doluysa) artık gecikmiş sayılmaz', () => {
      const bugun = new Date('2026-10-19T10:00:00Z');
      const gecmisTarih = new Date('2026-10-10T10:00:00Z');
      expect(isBorrowOverdue(gecmisTarih, gecmisTarih, bugun)).toBe(false);
    });
  });

  describe('İş Kuralı 4: canDeleteBook (Aktif Ödünçteki Kitabın Silinmesini Engelleme)', () => {
    it('Aktif ödünç kaydı olan (sayı > 0) kitap silinemez', () => {
      const result = canDeleteBook(2);
      expect(result.allowed).toBe(false);
      expect(result.reason).toContain('teslim edilmemiş aktif ödünç');
    });

    it('Aktif ödünç kaydı bulunmayan (sayı = 0) kitap silinebilir', () => {
      const result = canDeleteBook(0);
      expect(result.allowed).toBe(true);
    });
  });

  describe('Yardımcı Kural: calculateDueDate (Son Teslim Tarihi Hesaplama)', () => {
    it('Varsayılan 14 günlük ödünç süresini doğru hesaplamalıdır', () => {
      const baslangic = new Date('2026-10-01T00:00:00Z');
      const sonuc = calculateDueDate(baslangic, 14);
      expect(sonuc.getDate()).toBe(15);
    });
  });
});
