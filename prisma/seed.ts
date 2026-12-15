import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding veritabanı temizleniyor ve hazırlanıyor...');

  // Önce bağımlı tablolardan başlayarak temizlik yap (deleteMany)
  await prisma.odunc.deleteMany();
  await prisma.kitap.deleteMany();
  await prisma.uye.deleteMany();
  await prisma.kategori.deleteMany();

  console.log('1. Kategoriler ekleniyor (10 adet)...');
  const kategorilerData = [
    { ad: 'Bilgisayar & Yazılım', aciklama: 'Yazılım mühendisliği, algoritmalar ve web teknolojileri kaynakları' },
    { ad: 'Dünya Edebiyatı & Roman', aciklama: 'Klasik ve çağdaş dünya edebiyatı başyapıtları' },
    { ad: 'Tarih & Medeniyet', aciklama: 'Dünya ve Türk tarihi, uygarlık araştırmaları' },
    { ad: 'Felsefe & Mantık', aciklama: 'Klasik ve modern felsefe metinleri, düşünce tarihi' },
    { ad: 'Psikoloji & Davranış', aciklama: 'Bilişsel psikoloji, gelişim ve insan davranışı üzerine eserler' },
    { ad: 'Bilim & Evren', aciklama: 'Popüler bilim, astrofizik ve kuantum fiziği kitapları' },
    { ad: 'Sanat & Mimarlık', aciklama: 'Görsel sanatlar, tasarım ilkeleri ve mimari tarih' },
    { ad: 'Sosyoloji & Toplum', aciklama: 'Toplumsal yapılar, kültür ve sosyolojik kuramlar' },
    { ad: 'Ekonomi & Finans', aciklama: 'Mikro/makro iktisat, girişimcilik ve finans yönetimi' },
    { ad: 'Biyografi & Anı', aciklama: 'Tarihe yön veren liderler, bilim insanları ve sanatçıların yaşamları' },
  ];

  const olusturulanKategoriler = [];
  for (const k of kategorilerData) {
    const item = await prisma.kategori.create({ data: k });
    olusturulanKategoriler.push(item);
  }

  console.log('2. Üyeler ekleniyor (12 adet)...');
  const uyelerData = [
    { adSoyad: 'Ahmet Yılmaz', eposta: 'ahmet.yilmaz@bto303.edu.tr', telefon: '05551234501', uyeNo: 'UYE-1001', aktifMi: true },
    { adSoyad: 'Ayşe Kaya', eposta: 'ayse.kaya@bto303.edu.tr', telefon: '05551234502', uyeNo: 'UYE-1002', aktifMi: true },
    { adSoyad: 'Mehmet Demir', eposta: 'mehmet.demir@bto303.edu.tr', telefon: '05551234503', uyeNo: 'UYE-1003', aktifMi: true },
    { adSoyad: 'Fatma Çelik', eposta: 'fatma.celik@bto303.edu.tr', telefon: '05551234504', uyeNo: 'UYE-1004', aktifMi: true },
    { adSoyad: 'Ali Şahin', eposta: 'ali.sahin@bto303.edu.tr', telefon: '05551234505', uyeNo: 'UYE-1005', aktifMi: true },
    { adSoyad: 'Zeynep Öztürk', eposta: 'zeynep.ozturk@bto303.edu.tr', telefon: '05551234506', uyeNo: 'UYE-1006', aktifMi: true },
    { adSoyad: 'Can Yıldız', eposta: 'can.yildiz@bto303.edu.tr', telefon: '05551234507', uyeNo: 'UYE-1007', aktifMi: true },
    { adSoyad: 'Elif Aydın', eposta: 'elif.aydin@bto303.edu.tr', telefon: '05551234508', uyeNo: 'UYE-1008', aktifMi: true },
    { adSoyad: 'Burak Arslan', eposta: 'burak.arslan@bto303.edu.tr', telefon: '05551234509', uyeNo: 'UYE-1009', aktifMi: true },
    { adSoyad: 'Selin Koç', eposta: 'selin.koc@bto303.edu.tr', telefon: '05551234510', uyeNo: 'UYE-1010', aktifMi: true },
    { adSoyad: 'Emre Güneş', eposta: 'emre.gunes@bto303.edu.tr', telefon: '05551234511', uyeNo: 'UYE-1011', aktifMi: false }, // Pasif üye testi için
    { adSoyad: 'Gamze Tekin', eposta: 'gamze.tekin@bto303.edu.tr', telefon: '05551234512', uyeNo: 'UYE-1012', aktifMi: true },
  ];

  const olusturulanUyeler = [];
  for (const u of uyelerData) {
    const item = await prisma.uye.create({ data: u });
    olusturulanUyeler.push(item);
  }

  console.log('3. Kitaplar ekleniyor (12 adet)...');
  const kitaplarData = [
    {
      baslik: 'Clean Code: A Handbook of Agile Software Craftsmanship',
      yazar: 'Robert C. Martin',
      isbn: '978-0132350884',
      sayfaSayisi: 464,
      stokSayisi: 4,
      kategoriId: olusturulanKategoriler[0].id,
    },
    {
      baslik: 'Refactoring: Improving the Design of Existing Code',
      yazar: 'Martin Fowler',
      isbn: '978-0134757599',
      sayfaSayisi: 448,
      stokSayisi: 3,
      kategoriId: olusturulanKategoriler[0].id,
    },
    {
      baslik: 'Suç ve Ceza',
      yazar: 'Fyodor Dostoyevski',
      isbn: '978-9750719387',
      sayfaSayisi: 687,
      stokSayisi: 5,
      kategoriId: olusturulanKategoriler[1].id,
    },
    {
      baslik: '1984',
      yazar: 'George Orwell',
      isbn: '978-9750718533',
      sayfaSayisi: 352,
      stokSayisi: 6,
      kategoriId: olusturulanKategoriler[1].id,
    },
    {
      baslik: 'Devlet',
      yazar: 'Platon',
      isbn: '978-9754580228',
      sayfaSayisi: 372,
      stokSayisi: 2,
      kategoriId: olusturulanKategoriler[3].id,
    },
    {
      baslik: 'Kozmos: Evrenin ve İnsanın Evrimi',
      yazar: 'Carl Sagan',
      isbn: '978-6052952894',
      sayfaSayisi: 384,
      stokSayisi: 3,
      kategoriId: olusturulanKategoriler[5].id,
    },
    {
      baslik: 'Sapiens: Hayvanlardan Tanrılara İnsan Türünün Kısa Bir Tarihi',
      yazar: 'Yuval Noah Harari',
      isbn: '978-6054764037',
      sayfaSayisi: 412,
      stokSayisi: 5,
      kategoriId: olusturulanKategoriler[2].id,
    },
    {
      baslik: 'Düşünme, Hızlı ve Yavaş',
      yazar: 'Daniel Kahneman',
      isbn: '978-6054456574',
      sayfaSayisi: 576,
      stokSayisi: 2,
      kategoriId: olusturulanKategoriler[4].id,
    },
    {
      baslik: 'Sanatın Öyküsü',
      yazar: 'E. H. Gombrich',
      isbn: '978-9751403278',
      sayfaSayisi: 688,
      stokSayisi: 1,
      kategoriId: olusturulanKategoriler[6].id,
    },
    {
      baslik: 'Ulusların Düşüşü',
      yazar: 'Daron Acemoğlu, James A. Robinson',
      isbn: '978-6055176167',
      sayfaSayisi: 496,
      stokSayisi: 4,
      kategoriId: olusturulanKategoriler[8].id,
    },
    {
      baslik: 'Steve Jobs',
      yazar: 'Walter Isaacson',
      isbn: '978-6055530730',
      sayfaSayisi: 656,
      stokSayisi: 2,
      kategoriId: olusturulanKategoriler[9].id,
    },
    {
      baslik: 'Tükenmiş Stoklu Nadir Eser',
      yazar: 'Koleksiyon Heyeti',
      isbn: '978-9999999999',
      sayfaSayisi: 150,
      stokSayisi: 0, // Kural testi için stok: 0
      kategoriId: olusturulanKategoriler[0].id,
    },
  ];

  const olusturulanKitaplar = [];
  for (const b of kitaplarData) {
    const item = await prisma.kitap.create({ data: b });
    olusturulanKitaplar.push(item);
  }

  console.log('4. Ödünç kayıtları ekleniyor (12 adet)...');
  const simdi = new Date();
  const gunMs = 24 * 60 * 60 * 1000;

  const odunclerData = [
    {
      kitapId: olusturulanKitaplar[0].id,
      uyeId: olusturulanUyeler[0].id,
      oduncTarihi: new Date(simdi.getTime() - 5 * gunMs),
      sonTeslimTarihi: new Date(simdi.getTime() + 9 * gunMs),
      durum: 'AKTIF',
      notlar: 'Dönem ödevi için ödünç alındı',
    },
    {
      kitapId: olusturulanKitaplar[1].id,
      uyeId: olusturulanUyeler[1].id,
      oduncTarihi: new Date(simdi.getTime() - 2 * gunMs),
      sonTeslimTarihi: new Date(simdi.getTime() + 12 * gunMs),
      durum: 'AKTIF',
      notlar: 'Temiz durumda teslim edildi',
    },
    {
      kitapId: olusturulanKitaplar[2].id,
      uyeId: olusturulanUyeler[2].id,
      oduncTarihi: new Date(simdi.getTime() - 20 * gunMs),
      sonTeslimTarihi: new Date(simdi.getTime() - 6 * gunMs),
      durum: 'GECIKTI',
      notlar: 'Üyeye SMS hatırlatması gönderildi',
    },
    {
      kitapId: olusturulanKitaplar[3].id,
      uyeId: olusturulanUyeler[3].id,
      oduncTarihi: new Date(simdi.getTime() - 14 * gunMs),
      sonTeslimTarihi: new Date(simdi.getTime() - 1 * gunMs),
      iadeTarihi: new Date(simdi.getTime() - 2 * gunMs),
      durum: 'IADE_EDILDI',
      notlar: 'Zamanında eksiksiz iade edildi',
    },
    {
      kitapId: olusturulanKitaplar[4].id,
      uyeId: olusturulanUyeler[4].id,
      oduncTarihi: new Date(simdi.getTime() - 3 * gunMs),
      sonTeslimTarihi: new Date(simdi.getTime() + 11 * gunMs),
      durum: 'AKTIF',
      notlar: 'Felsefe semineri hazırlığı',
    },
    {
      kitapId: olusturulanKitaplar[5].id,
      uyeId: olusturulanUyeler[5].id,
      oduncTarihi: new Date(simdi.getTime() - 10 * gunMs),
      sonTeslimTarihi: new Date(simdi.getTime() + 4 * gunMs),
      durum: 'AKTIF',
      notlar: 'Astronomi kulübü okuması',
    },
    {
      kitapId: olusturulanKitaplar[6].id,
      uyeId: olusturulanUyeler[6].id,
      oduncTarihi: new Date(simdi.getTime() - 15 * gunMs),
      sonTeslimTarihi: new Date(simdi.getTime() - 1 * gunMs),
      iadeTarihi: new Date(simdi.getTime() - 1 * gunMs),
      durum: 'IADE_EDILDI',
      notlar: 'Sorunsuz teslim alındı',
    },
    {
      kitapId: olusturulanKitaplar[7].id,
      uyeId: olusturulanUyeler[7].id,
      oduncTarihi: new Date(simdi.getTime() - 18 * gunMs),
      sonTeslimTarihi: new Date(simdi.getTime() - 4 * gunMs),
      durum: 'GECIKTI',
      notlar: 'İade tarihi geçti, e-posta ile ulaşıldı',
    },
    {
      kitapId: olusturulanKitaplar[8].id,
      uyeId: olusturulanUyeler[8].id,
      oduncTarihi: new Date(simdi.getTime() - 4 * gunMs),
      sonTeslimTarihi: new Date(simdi.getTime() + 10 * gunMs),
      durum: 'AKTIF',
      notlar: 'Sanat tarihi atölyesi için',
    },
    {
      kitapId: olusturulanKitaplar[9].id,
      uyeId: olusturulanUyeler[9].id,
      oduncTarihi: new Date(simdi.getTime() - 7 * gunMs),
      sonTeslimTarihi: new Date(simdi.getTime() + 7 * gunMs),
      durum: 'AKTIF',
      notlar: 'İktisat dersi kaynak kitabı',
    },
    {
      kitapId: olusturulanKitaplar[10].id,
      uyeId: olusturulanUyeler[0].id, // Ahmet Yılmaz 2. ödünç
      oduncTarihi: new Date(simdi.getTime() - 1 * gunMs),
      sonTeslimTarihi: new Date(simdi.getTime() + 13 * gunMs),
      durum: 'AKTIF',
      notlar: 'Biyografi araştırması',
    },
    {
      kitapId: olusturulanKitaplar[2].id,
      uyeId: olusturulanUyeler[1].id,
      oduncTarihi: new Date(simdi.getTime() - 30 * gunMs),
      sonTeslimTarihi: new Date(simdi.getTime() - 16 * gunMs),
      iadeTarihi: new Date(simdi.getTime() - 16 * gunMs),
      durum: 'IADE_EDILDI',
      notlar: 'Eski ödünç arşivi kaydı',
    },
  ];

  for (const o of odunclerData) {
    await prisma.odunc.create({ data: o });
  }

  console.log('✅ Tohumlama (seed) başarıyla tamamlandı:');
  console.log(`- Kategori: ${olusturulanKategoriler.length} adet (En az 10 şartı sağlandı)`);
  console.log(`- Uye: ${olusturulanUyeler.length} adet (En az 10 şartı sağlandı)`);
  console.log(`- Kitap: ${olusturulanKitaplar.length} adet (En az 10 şartı sağlandı)`);
  console.log(`- Odunc: ${odunclerData.length} adet (En az 10 şartı sağlandı)`);
}

main()
  .catch((e) => {
    console.error('Seed hatası:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
