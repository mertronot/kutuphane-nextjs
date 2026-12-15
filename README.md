# Kütüphane yönetimi · Next.js

**BTÖ-303 · Ara uygulama 2** · [Ders yönergesi](26-27-bto-303-ara-uygulama-2.md) · [Ders notları](docs/ders-notlari.md)

Laravel örneğindeki kitap, üye ve ödünç ilişkilerini bu kez Next.js, Prisma ve SQLite ile inceleyin.

## İlk kurulum

Git, Node.js 24 LTS ve npm gerekir. Aşağıdaki komutları yeni bir klasör oluşturabileceğiniz bir terminalde çalıştırın.

```bash
git clone https://github.com/mertronot/bto303-ara-2.git
cd bto303-ara-2
npm ci
node setup.mjs
npx prisma migrate deploy
npx prisma db seed
npm run dev
```

[Uygulamayı localhost üzerinde açın](http://localhost:3000). Sunucuyu durdurmak için **Ctrl+C** kullanın. Sonraki açılışlarda proje klasöründe yalnızca `npm run dev` çalıştırın.

## İlk deneme

Kitaplar sayfasından bir kitap seçin. Ödünç Ver ekranında bir üye seçerek stok değişimini izleyin. Yerel veritabanı `prisma/dev.db` dosyasıdır. Özgün PostgreSQL geçişleri `prisma/postgresql-migrations` altında saklanır.

**Dikkat** — `npx prisma db seed` önce mevcut kütüphane kayıtlarını siler. Yalnızca ilk kurulumda kullanın. Kontrol için `npm test`, `npm run lint` ve `npm run build` komutlarını çalıştırın.

## Ekran görüntüleri

### Ödünç ve stok özeti

![Ödünç ve stok özeti](docs/ekranlar/1.png)

### Kitap kataloğu

![Kitap kataloğu](docs/ekranlar/2.png)

---

Bu örnek, derste öğretmen bilgisayarında yapay zekâ desteğiyle geliştirildi. Ders yönergesi özgün ödev koşullarını içerir. Bu sürüm tek bilgisayarda yerel kullanım içindir. Bulut kurulumu gerekmez. Gerçek kişisel verileri ve gizli anahtarları depoya eklemeyin.
