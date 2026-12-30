-- CreateTable
CREATE TABLE "jadwal_makan" (
    "id" SERIAL NOT NULL,
    "namaHewan" TEXT NOT NULL,
    "jenisHewan" TEXT NOT NULL,
    "waktuMakan" TEXT NOT NULL,
    "jenisMakanan" TEXT NOT NULL,
    "porsi" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'Belum Diberi Makan',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "jadwal_makan_pkey" PRIMARY KEY ("id")
);
