# Kütüphane yönetimi · Next.js

**BTÖ-303** · [Ders yönergesi](ders-yonergesi.md) · [Ders notları](docs/ders-notlari.md)

Kütüphane Yönetimi, kitap kataloğu ve ödünç kayıtlarının takibi için Next.js ve Prisma tabanlı bir web uygulamasıdır. Sistem, ödünç verme işlemi öncesinde kitabın stok durumunu, üyeliğin geçerliliğini ve üyenin ödünç alma sınırını denetler. Yönetim paneli, aktif ödünç kayıtlarını ve geciken iadeleri gösterir.

## İlk kurulum

Git, Node.js 24 LTS ve npm gerekir. Aşağıdaki komutları yeni bir klasör oluşturabileceğiniz bir terminalde çalıştırın.

```bash
git clone https://github.com/mertronot/kutuphane-nextjs.git
cd kutuphane-nextjs
npm ci
node setup.mjs
npx prisma migrate deploy
npx prisma db seed
npm run dev
```

[Uygulamayı localhost üzerinde açın](http://localhost:3000). Sunucuyu durdurmak için **Ctrl+C** kullanın. Sonraki açılışlarda proje klasöründe yalnızca `npm run dev` çalıştırın.

## Kullanım

Kitaplar sayfasından bir kitap seçin. Ödünç Ver ekranında bir üye seçerek stok değişimini izleyin. Yerel veritabanı `prisma/dev.db` dosyasıdır. Özgün PostgreSQL geçişleri `prisma/postgresql-migrations` altında saklanır.

**Dikkat** — `npx prisma db seed` önce mevcut kütüphane kayıtlarını siler. Yalnızca ilk kurulumda kullanın. Kontrol için `npm test`, `npm run lint` ve `npm run build` komutlarını çalıştırın.

## Ekran görüntüleri

### Ödünç ve stok özeti

![Ödünç ve stok özeti](docs/ekranlar/1.png)

### Kitap kataloğu

![Kitap kataloğu](docs/ekranlar/2.png)

---

Bu sürüm, bulut hizmeti yapılandırması gerektirmeden yerel ortamda çalışır. Kişisel veriler ve gizli anahtarlar sürüm kontrolü dışında tutulmalıdır.
