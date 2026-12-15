## Değerlendirme rubriği (100 puan)

Rubrik 8 kategoride 32 maddeden oluşur ve toplam 100 puandır; teslim için `DEGERLENDIRME.txt` içindeki nihai toplam en az 85 olmalıdır.

Puanlama kuralları:

- Madde tam karşılanmışsa tam puan, kısmen karşılanmışsa yarısı (aşağı yuvarlanır), karşılanmamışsa 0 verilir.
- Kanıtı gösterilemeyen madde 0 alır. Kanıt; çalıştırılan komutun çıktısı, dosya yolu (gerekirse satır numarası) ya da ekran görüntüsü olmalıdır. Ajanın ağ erişimi yoksa canlı adres maddeleri için öğrenciden ekran görüntüsü istenir.
- H2 maddesinde ajan yalnızca dosyanın varlığını ve kelime sayısını kontrol eder; metnin sana ait olduğunu öğretim elemanı doğrular.

### A. Konsept ve kapsam (10 puan)

| Kod | Madde | Puan | Kanıt / doğrulama |
| --- | --- | --- | --- |
| A1 | README'de konsept açıklaması: kim kullanır, hangi problemi çözer (en az 5 cümle) | 4 | `README.md` ilgili bölümü |
| A2 | En az 3 varlık var ve hepsi konsepte özgü adlar taşıyor (`item`, `data` gibi genel adlar yok) | 3 | `grep -n '^model ' prisma/schema.prisma` çıktısı |
| A3 | En az 2 konsepte özgü iş kuralı uygulanmış ve README'de sayılmış | 3 | Kuralın kodda yeri (dosya ve satır) ve onu sınayan test adı |

### B. Veri katmanı (15 puan)

| Kod | Madde | Puan | Kanıt / doğrulama |
| --- | --- | --- | --- |
| B1 | Prisma şeması tüm varlıkları, tipleri, gereken yerde `@unique`/`@@index` tanımlarını içeriyor; migration'lar repoda | 4 | `npx prisma validate` çıktısı ve `ls prisma/migrations` |
| B2 | İlişkiler iki yönde tanımlı: en az 1 bire çok ve en az 1 çoka çok (ya da ikinci bir bire çok) | 4 | `schema.prisma` içindeki ilişki alanları |
| B3 | `prisma/seed.ts` her ana varlık için en az 10 gerçekçi kayıt üretiyor | 4 | `npx prisma db seed` çıktısı |
| B4 | Prisma Client tek örnekten kullanılıyor (`lib/prisma.ts`); listelerde `include`/`select` ile gereksiz sorgu (N+1) önlenmiş | 3 | `lib/prisma.ts` ve ilgili sorgu satırları |

### C. CRUD işlevselliği (20 puan)

| Kod | Madde | Puan | Kanıt / doğrulama |
| --- | --- | --- | --- |
| C1 | En az 2 varlık için oluşturma, listeleme, detay, güncelleme ve silme uçtan uca çalışıyor (Server Actions ya da Route Handlers) | 5 | İlgili dosya yolları ve canlı adreste denenen akışın kısa notu |
| C2 | Create/Edit formları hata sonrası girilen değeri koruyor; ilişkili alanlar select ile seçiliyor | 4 | İlgili form bileşenleri |
| C3 | Liste sayfasında sayfalama ve sıralama var (`skip`/`take`, `orderBy`) | 3 | Sorgu satırı |
| C4 | En az bir listede arama ya da filtre çalışıyor | 3 | Sorgu satırı ve ilgili test ya da elle deneme notu |
| C5 | Silmede onay adımı var; ilişkili kayıtlar için bilinçli davranış (`onDelete`: Cascade ya da Restrict) seçilmiş | 3 | Bileşen ve `schema.prisma` satırı |
| C6 | Detay sayfası ilişkili kayıtları gösteriyor | 2 | Detay sayfası dosyası |

### D. Doğrulama ve güvenlik (10 puan)

| Kod | Madde | Puan | Kanıt / doğrulama |
| --- | --- | --- | --- |
| D1 | Tüm yazma işlemlerinde sunucu tarafında Zod doğrulaması var; hata mesajları kullanıcıya gösteriliyor | 4 | `grep -rn 'z.object' app lib` çıktısı ve hata gösteren bileşen |
| D2 | Ham form/istek verisi doğrulanmadan doğrudan `prisma.create`/`update` çağrısına verilmiyor | 2 | İlgili eylem ya da route dosyası |
| D3 | `.env*` repoda yok, `.env.example` var, repoda parola ya da bağlantı adresi yok | 2 | `git ls-files .env .env.local` boş döner; `git ls-files .env.example` dosyayı gösterir; `git grep -n 'postgres://'` boş döner |
| D4 | `dangerouslySetInnerHTML` kullanılmıyor ya da gerekçeli | 2 | `grep -rn 'dangerouslySetInnerHTML' app components` çıktısı |

### E. Arayüz ve kullanılabilirlik (10 puan)

| Kod | Madde | Puan | Kanıt / doğrulama |
| --- | --- | --- | --- |
| E1 | Ortak layout, gezinme menüsü ve etkin sayfa vurgusu var | 3 | `app/layout.tsx` ve menü bileşeninin yolu |
| E2 | 375 px genişlikte yatay taşma ya da kaydırma yok | 3 | Ekran görüntüsü ya da tarayıcıda denemenin kısa notu |
| E3 | Boş liste durumu ile başarı ve hata geri bildirimi var | 2 | İlgili bileşen |
| E4 | Başlık ve etiketler konsept diliyle tutarlı (genel "Item", "Record" yok) | 2 | Sayfa ve bileşen dosyalarının taraması |

### F. Test ve kalite (10 puan)

| Kod | Madde | Puan | Kanıt / doğrulama |
| --- | --- | --- | --- |
| F1 | `npm test` hatasız; en az 8 test var (Zod şemaları ve en az 2 iş kuralı dahil) | 5 | `npm test` çıktısı (geçen/toplam) |
| F2 | İş kuralları arayüzden ve veritabanından ayrı, saf fonksiyonlar olarak `lib/rules` altında; testler bunları doğrudan çağırıyor | 3 | `ls lib/rules` ve test dosyasındaki içe aktarmalar |
| F3 | Kod stili ve derleme temiz | 2 | `npm run lint` ve `npm run build` çıktıları |

### G. Yayın, Git ve belgeleme (15 puan)

| Kod | Madde | Puan | Kanıt / doğrulama |
| --- | --- | --- | --- |
| G1 | Vercel production dağıtımı başarılı ve canlı adres giriş istemeden açılıyor | 4 | Vercel dağıtım durumu görüntüsü; ağ varsa `curl -sI <canlı adres>` çıktısının ilk satırı (HTTP 200); `docs/canli-adres.png` |
| G2 | Canlı uygulama bulut veritabanında çalışıyor: canlı adreste oluşturulan kayıt listede görünüyor ve sayfa yenilenince kalıyor | 3 | `docs/canli-adres.png` |
| G3 | README'de canlı adres (ilk satır), kurulum adımları (klonla, `npm install`, `.env` oluştur, `npx prisma migrate dev`, `npx prisma db seed`, `npm run dev`) ve Mermaid ER diyagramı var | 3 | `README.md` |
| G4 | Ders süresi içinde en az 8 anlamlı commit atılmış; commit yazarı GitHub hesabıyla eşleşiyor | 3 | `git rev-list --count HEAD` ve `git log --format='%h %an <%ae> %s'` |
| G5 | Depo private ve [öğretim elemanının e-posta adresi] collaborator olarak eklendi | 2 | `docs/teslim-kaniti.png`; `gh` kuruluysa `gh repo view --json visibility` |

### H. Yapay zekâ şeffaflığı ve yansıtma (10 puan)

| Kod | Madde | Puan | Kanıt / doğrulama |
| --- | --- | --- | --- |
| H1 | `docs/ai-log/` içinde boş olmayan en az bir konuşma dışa aktarımı var | 3 | `ls -la docs/ai-log` |
| H2 | `docs/YANSITMA.md` en az 200 kelime ve şablondaki 5 soruyu yanıtlıyor | 4 | `wc -w docs/YANSITMA.md` |
| H3 | `DEGERLENDIRME.txt` her madde için kanıt satırı ve tur geçmişi içeriyor | 3 | Dosyanın kendisi |

Kategori toplamları: 10 + 15 + 20 + 10 + 10 + 10 + 15 + 10 = 100.
