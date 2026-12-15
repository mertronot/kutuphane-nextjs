-- CreateTable
CREATE TABLE "Kategori" (
    "id" TEXT NOT NULL,
    "ad" TEXT NOT NULL,
    "aciklama" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Kategori_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Kitap" (
    "id" TEXT NOT NULL,
    "baslik" TEXT NOT NULL,
    "yazar" TEXT NOT NULL,
    "isbn" TEXT NOT NULL,
    "sayfaSayisi" INTEGER NOT NULL,
    "stokSayisi" INTEGER NOT NULL DEFAULT 1,
    "kategoriId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Kitap_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Uye" (
    "id" TEXT NOT NULL,
    "adSoyad" TEXT NOT NULL,
    "eposta" TEXT NOT NULL,
    "telefon" TEXT NOT NULL,
    "uyeNo" TEXT NOT NULL,
    "aktifMi" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Uye_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Odunc" (
    "id" TEXT NOT NULL,
    "kitapId" TEXT NOT NULL,
    "uyeId" TEXT NOT NULL,
    "oduncTarihi" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "sonTeslimTarihi" TIMESTAMP(3) NOT NULL,
    "iadeTarihi" TIMESTAMP(3),
    "durum" TEXT NOT NULL DEFAULT 'AKTIF',
    "notlar" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Odunc_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Kategori_ad_key" ON "Kategori"("ad");

-- CreateIndex
CREATE INDEX "Kategori_ad_idx" ON "Kategori"("ad");

-- CreateIndex
CREATE UNIQUE INDEX "Kitap_isbn_key" ON "Kitap"("isbn");

-- CreateIndex
CREATE INDEX "Kitap_baslik_idx" ON "Kitap"("baslik");

-- CreateIndex
CREATE INDEX "Kitap_kategoriId_idx" ON "Kitap"("kategoriId");

-- CreateIndex
CREATE UNIQUE INDEX "Uye_eposta_key" ON "Uye"("eposta");

-- CreateIndex
CREATE UNIQUE INDEX "Uye_uyeNo_key" ON "Uye"("uyeNo");

-- CreateIndex
CREATE INDEX "Uye_uyeNo_idx" ON "Uye"("uyeNo");

-- CreateIndex
CREATE INDEX "Uye_eposta_idx" ON "Uye"("eposta");

-- CreateIndex
CREATE INDEX "Odunc_kitapId_idx" ON "Odunc"("kitapId");

-- CreateIndex
CREATE INDEX "Odunc_uyeId_idx" ON "Odunc"("uyeId");

-- CreateIndex
CREATE INDEX "Odunc_durum_idx" ON "Odunc"("durum");

-- AddForeignKey
ALTER TABLE "Kitap" ADD CONSTRAINT "Kitap_kategoriId_fkey" FOREIGN KEY ("kategoriId") REFERENCES "Kategori"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Odunc" ADD CONSTRAINT "Odunc_kitapId_fkey" FOREIGN KEY ("kitapId") REFERENCES "Kitap"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Odunc" ADD CONSTRAINT "Odunc_uyeId_fkey" FOREIGN KEY ("uyeId") REFERENCES "Uye"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
