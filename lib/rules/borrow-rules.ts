/**
 * Kütüphane Ödünç ve Envanter Yönetim Sistemi - Saf İş Kuralları (Pure Functions)
 * 
 * Bu kurallar arayüzden (UI) ve veritabanı işlemlerinden bağımsızdır.
 * Girdi parametrelerine göre deterministik sonuç üretir ve yan etki (side-effect) barındırmaz.
 */

export interface RuleResult {
  allowed: boolean;
  reason?: string;
}

/**
 * İş Kuralı 1: Kitap Stok Kontrolü
 * Kütüphanedeki mevcut stoku 0 veya daha az olan bir kitap ödünç verilemez.
 */
export function canBorrowBook(stokSayisi: number): RuleResult {
  if (typeof stokSayisi !== 'number' || isNaN(stokSayisi)) {
    return { allowed: false, reason: 'Geçersiz stok sayısı.' };
  }
  if (stokSayisi <= 0) {
    return {
      allowed: false,
      reason: 'Bu kitabın kütüphane rafındaki stoku tükenmiştir, ödünç verilemez.',
    };
  }
  return { allowed: true };
}

/**
 * İş Kuralı 2: Üye Durumu ve Aktif Ödünç Limiti Kontrolü
 * Üyeliği pasif olan (aktifMi === false) veya üzerinde 3 veya daha fazla
 * teslim edilmemiş aktif ödünç kaydı bulunan üyelere yeni kitap verilemez.
 */
export function canMemberBorrow(
  aktifMi: boolean,
  aktifOduncSayisi: number,
  maxLimit: number = 3
): RuleResult {
  if (!aktifMi) {
    return {
      allowed: false,
      reason: 'Üyeliği pasif durumda olan kullanıcılar yeni kitap ödünç alamaz.',
    };
  }

  if (typeof aktifOduncSayisi !== 'number' || aktifOduncSayisi < 0) {
    return { allowed: false, reason: 'Geçersiz aktif ödünç sayısı.' };
  }

  if (aktifOduncSayisi >= maxLimit) {
    return {
      allowed: false,
      reason: `Bir üye aynı anda en fazla ${maxLimit} adet aktif ödünç kitaba sahip olabilir. Lütfen önceki kitapları iade ediniz.`,
    };
  }

  return { allowed: true };
}

/**
 * İş Kuralı 3: Gecikmiş Teslim Denetimi
 * İade edilmemiş bir ödünç kaydında son teslim tarihi geçmişse gecikmiş kabul edilir.
 */
export function isBorrowOverdue(
  sonTeslimTarihi: Date | string,
  iadeTarihi?: Date | string | null,
  referansTarih: Date = new Date()
): boolean {
  // Eğer kitap zaten iade edilmişse gecikmiş sayılmaz (iade anındaki gecikme farklı kontrol edilir)
  if (iadeTarihi) {
    return false;
  }

  const sonTeslim = new Date(sonTeslimTarihi);
  return referansTarih.getTime() > sonTeslim.getTime();
}

/**
 * İş Kuralı 4: Aktif Ödünçteki Kitabın Silinmesini Engelleme
 * Aktif (teslim edilmemiş) ödünç kaydı bulunan bir kitap envanterden silinemez.
 */
export function canDeleteBook(aktifOduncSayisi: number): RuleResult {
  if (aktifOduncSayisi > 0) {
    return {
      allowed: false,
      reason: 'Bu kitaba ait teslim edilmemiş aktif ödünç kayıtları bulunmaktadır. Önce iade işlemleri tamamlanmalıdır.',
    };
  }
  return { allowed: true };
}

/**
 * Yardımcı İş Kuralı: Son Teslim Tarihi Hesaplama
 * Standart kütüphane ödünç süresi 14 gündür.
 */
export function calculateDueDate(oduncTarihi: Date = new Date(), gunSayisi: number = 14): Date {
  const due = new Date(oduncTarihi.getTime());
  due.setDate(due.getDate() + gunSayisi);
  return due;
}
