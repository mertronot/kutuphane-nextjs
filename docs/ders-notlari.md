> Dersteki özgün geliştirme notlarıdır. Güncel yerel kurulum için [README](../README.md) dosyasını izleyin.

# Kütüphane Ödünç ve Envanter Yönetim Sistemi (BTÖ-303 Ara Uygulama 2)

Bu proje, BTÖ-303 dersi kapsamında geliştirilmiş; modern, güvenilir ve konsept tabanlı bir **Kütüphane Ödünç ve Envanter Yönetim Sistemi** Next.js (App Router, TypeScript, Prisma, Neon Postgres, Tailwind CSS) web uygulamasıdır.

---

## 1. Konsept Tanımı ve Problem Çözümü (A1)

### Kim Kullanır?
Bu sistemi kütüphane görevlileri, arşiv uzmanları ve kütüphane yöneticileri günlük envanter ve ödünç operasyonlarını yürütmek amacıyla kullanır. Ayrıca kütüphaneye kayıtlı üyelerin (öğrenciler ve araştırmacılar) kitap hareketleri ve teslim tarihleri bu sistem üzerinden takip edilir.

### Hangi Problemi Çözer?
Geleneksel veya manuel kütüphane yönetiminde kitapların hangi üyede olduğu, iade sürelerinin geçip geçmediği ve mevcut raf stoklarının takibi ciddi gecikmelere ve kayıplara yol açmaktadır. Bu web uygulaması, kitapları tematik kategorilere göre kataloglayarak stok yönetimini modern ve hatasız bir biçimde otomatikleştirir. Üyelerin aktif ödünçlerini denetleyerek kurallara aykırı mükerrer teslimleri, stoksuz ödünç vermeyi ve gecikmiş üyelerin yeni kitap almasını engelleyen güvenilir iş kuralları sunar. Modern ve duyarlı (responsive) Next.js App Router arayüzü sayesinde tüm masaüstü ve mobil cihazlarda kütüphane operasyonlarının eksiksiz ve güvenli yürütülmesini sağlar.

---

## 2. Varlıklar ve Alanlar (Entities - A2)

Sistemde konsepte özgü 4 temel varlık bulunmaktadır (`item`, `data` gibi genel isimler kesinlikle kullanılmamıştır):

1. **`Kategori` (Categories):** Kitapların türlerini ve bölümlerini temsil eder (`id`, `ad`, `aciklama`, `createdAt`, `updatedAt`).
2. **`Kitap` (Books):** Kütüphane envanterindeki kitapları temsil eder (`id`, `kategoriId`, `baslik`, `yazar`, `isbn`, `sayfaSayisi`, `stokSayisi`, `createdAt`, `updatedAt`).
3. **`Uye` (Members):** Kütüphaneye kayıtlı okuyucuları temsil eder (`id`, `adSoyad`, `eposta`, `telefon`, `uyeNo`, `aktifMi`, `createdAt`, `updatedAt`).
4. **`Odunc` (Borrowings):** Kitap ile üye arasındaki ödünç alma ilişkisini ve işlem geçmişini temsil eder (`id`, `kitapId`, `uyeId`, `oduncTarihi`, `sonTeslimTarihi`, `iadeTarihi`, `durum`, `notlar`, `createdAt`, `updatedAt`).

---

## 3. Konsepte Özgü İş Kuralları (Business Rules - A3, F2)

İş kuralları arayüzden ve veritabanından tamamen bağımsız, saf fonksiyonlar (pure functions) olarak `lib/rules/` altında yazılmıştır ve Vitest ile birim testlerle sınanmaktadır:

1. **İş Kuralı 1: Stok Denetimi (`canBorrowBook`)**
   - *Tanım:* Kütüphanedeki mevcut stoku 0 veya daha az olan bir kitap ödünç verilemez. Ödünç verildiğinde stok kontrolü zorunludur.
   - *Kod Konumu:* `lib/rules/borrow-rules.ts` (`canBorrowBook` fonksiyonu)
   - *Test:* `tests/rules.test.ts` (`canBorrowBook: stok 0 ise ödünç verilemez`)

2. **İş Kuralı 2: Üye Durumu ve Aktif Ödünç Limiti (`canMemberBorrow`)**
   - *Tanım:* Üyeliği pasif olan (`aktifMi = false`) üyelere veya üzerinde 3 ve daha fazla aktif iade edilmemiş ödünç kaydı bulunan üyelere yeni kitap verilemez.
   - *Kod Konumu:* `lib/rules/borrow-rules.ts` (`canMemberBorrow` fonksiyonu)
   - *Test:* `tests/rules.test.ts` (`canMemberBorrow: pasif üye veya 3 limitine ulaşan üye ödünç alamaz`)

3. **İş Kuralı 3: Gecikmiş Teslim Denetimi (`isBorrowOverdue`)**
   - *Tanım:* Henüz iade edilmemiş bir ödünç kaydında son teslim tarihi geçmişse kayıt gecikmiş kabul edilir.
   - *Kod Konumu:* `lib/rules/borrow-rules.ts` (`isBorrowOverdue` fonksiyonu)
   - *Test:* `tests/rules.test.ts` (`isBorrowOverdue: teslim tarihi geçmiş ve iade edilmemiş kitap gecikmiştir`)

4. **İş Kuralı 4: Aktif Ödünçteki Kitabın Silinmesini Engelleme (`canDeleteBook`)**
   - *Tanım:* Aktif (teslim edilmemiş) ödünç kaydı bulunan bir kitap envanterden silinemez.
   - *Kod Konumu:* `lib/rules/borrow-rules.ts` (`canDeleteBook` fonksiyonu)
   - *Test:* `tests/rules.test.ts` (`canDeleteBook: aktif ödünç kaydı olan kitap silinemez`)

---

## 4. Veritabanı İlişkileri (Mermaid ER Diyagramı - B1, B2, G3)

```mermaid
erDiagram
    Kategori ||--o{ Kitap : "kategorilendirir (1:N)"
    Uye ||--o{ Odunc : "odunc_alir (1:N)"
    Kitap ||--o{ Odunc : "odunc_verilir (1:N)"

    Kategori {
        string id PK
        string ad
        string aciklama
        datetime createdAt
        datetime updatedAt
    }
    Kitap {
        string id PK
        string baslik
        string yazar
        string isbn
        int sayfaSayisi
        int stokSayisi
        string kategoriId FK
        datetime createdAt
        datetime updatedAt
    }
    Uye {
        string id PK
        string adSoyad
        string eposta
        string telefon
        string uyeNo
        boolean aktifMi
        datetime createdAt
        datetime updatedAt
    }
    Odunc {
        string id PK
        string kitapId FK
        string uyeId FK
        datetime oduncTarihi
        datetime sonTeslimTarihi
        datetime iadeTarihi
        string durum
        string notlar
        datetime createdAt
        datetime updatedAt
    }
```

---

## 5. Kurulum ve Çalıştırma Adımları (G3)

### Gereksinimler
- Node.js (v18.17+ veya v20+)
- npm veya pnpm
- PostgreSQL veritabanı (Vercel Neon Postgres veya yerel Postgres)

### Adım Adım Kurulum

1. **Depoyu klonlayın:**
   ```bash
   git clone <depo-adresi>
   cd bto303-ara2-<ogrenci-no>
   ```

2. **Bağımlılıkları yükleyin:**
   ```bash
   npm install
   ```

3. **Ortam değişkenlerini hazırlayın:**
   ```bash
   cp .env.example .env
   # .env dosyasındaki DATABASE_URL değişkenine Postgres bağlantı adresinizi girin
   ```

4. **Veritabanı şemasını uygulayın (migration):**
   ```bash
   npx prisma migrate dev
   ```

5. **Örnek verileri yükleyin (seed - her varlık için en az 10 kayıt):**
   ```bash
   npx prisma db seed
   ```

6. **Geliştirme sunucusunu başlatın:**
   ```bash
   npm run dev
   ```
   Tarayıcınızda `http://localhost:3000` adresine gidin.

### Testleri ve Kod Kalitesini Çalıştırma
```bash
# Birim ve entegrasyon testleri (en az 8 test)
npm test

# Linter kontrolü
npm run lint

# Production derleme kontrolü
npm run build
```
