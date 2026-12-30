# Jadwal Makan Hewan

Aplikasi manajemen jadwal makan hewan peliharaan dengan frontend React + Vite dan backend NestJS + Prisma + PostgreSQL.

## Deskripsi

Memungkinkan pengguna menambah, melihat, mengubah status, dan menghapus jadwal makan hewan peliharaan. Data tersimpan di PostgreSQL sehingga tetap ada setelah server restart.

## Struktur Proyek

```
jadwalmakanhewan/
├── docs/screenshots/     # Screenshot hasil unit test, Lighthouse, & UI
├── src/                  # Frontend React + Vite
│   ├── components/       # Komponen UI
│   ├── config/api.js     # Konfigurasi URL backend
│   ├── utils/            # Fungsi murni (jadwalUtils.js) & unit test Vitest
│   └── App.jsx           # State & logic (fetch ke backend)
└── backend/              # Backend NestJS
    ├── src/
    │   ├── jadwal/       # Module CRUD jadwal
    │   ├── prisma/       # PrismaService & PrismaModule
    │   └── main.ts       # Entry point (port 3001)
    └── prisma/
        └── schema.prisma # Model JadwalMakan
```

## Cara Setup & Menjalankan

### Prasyarat
- Node.js 18+
- PostgreSQL (running di localhost:5432)

### 1. Setup Backend

```bash
cd backend

# Salin konfigurasi environment
cp .env.example .env
# Edit .env: isi DATABASE_URL dengan password PostgreSQL kamu

# Install dependencies
npm install

# Buat database (jalankan di psql atau pgAdmin):
# CREATE DATABASE jadwalhewan;

# Jalankan migrasi Prisma
npx prisma migrate deploy

# Jalankan backend (development)
npm run start:dev

# Atau production (setelah build)
npm run build
npm run start
```

Backend berjalan di: **http://localhost:3001**

### 2. Setup Frontend

```bash
# Di root folder (jadwalmakanhewan/)
npm install
npm run dev
```

Frontend berjalan di: **http://localhost:5173**

---

## Daftar Endpoint Backend

Base URL: `http://localhost:3001`

| Method | Endpoint              | Deskripsi                              |
|--------|-----------------------|----------------------------------------|
| GET    | `/jadwal`             | Ambil semua jadwal makan               |
| GET    | `/jadwal/statistik`   | Statistik count (total/sudah/belum)    |
| GET    | `/jadwal/:id`         | Ambil satu jadwal berdasarkan ID       |
| POST   | `/jadwal`             | Tambah jadwal baru                     |
| PUT    | `/jadwal/:id`         | Update jadwal (termasuk toggle status) |
| DELETE | `/jadwal/:id`         | Hapus jadwal                           |

### Contoh Body POST `/jadwal`

```json
{
  "namaHewan": "Ubi",
  "jenisHewan": "Kucing",
  "waktuMakan": "07:00",
  "jenisMakanan": "Whiskas Wet Food Tuna",
  "porsi": "1 sachet (85g)",
  "status": "Belum Diberi Makan"
}
```

### Contoh Response GET `/jadwal/statistik`

```json
{
  "total": 4,
  "sudah": 2,
  "belum": 2
}
```

---

## Laporan Tugas BAB 12 — Testing & Optimisasi Performa

### 1. Fungsi Murni & Kontrak Fungsi

Tiga fungsi JavaScript murni (tanpa efek samping dan terpisah dari komponen visual) diekstrak ke `src/utils/jadwalUtils.js` dan digunakan langsung oleh `FormTambahJadwal.jsx`, `DaftarJadwal.jsx`, dan `App.jsx`:

| No | Fungsi | Input Valid (Seharusnya Terjadi) | Kasus Tepi / Input Tidak Valid (Tidak Seharusnya Terjadi) |
|----|--------|----------------------------------|-----------------------------------------------------------|
| 1 | `validasiFormJadwal(input)` | Memvalidasi `namaHewan`, `waktuMakan` (format 24 jam `HH:MM`), dan `jenisMakanan`; memangkas spasi berlebih (`trim`); mengisi default `jenisHewan = "Kucing"`, `porsi = "1 Porsi Standar"`, `status = "Belum Diberi Makan"`; mengembalikan `{ valid: true, error: "", data }`. | Tidak melempar *exception* saat input `null`/bukan objek. Menolak field wajib kosong/spasi saja atau jam di luar `00:00`–`23:59` (mis. `"25:99"`) dengan `{ valid: false, error, data: null }`. |
| 2 | `filterJadwal(jadwalList, filterStatus, kataKunci)` | Menyaring array berdasarkan tab status (`"Semua"`, `"Belum Makan"`, `"Sudah Makan"`) dan pencarian *case-insensitive* pada `namaHewan`, `jenisHewan`, serta `jenisMakanan`, mengembalikan array baru tanpa memutasi input asli. | Tidak *crash* jika `jadwalList` bukan array (`null`/`undefined`) dan mengembalikan `[]`. Mengabaikan spasi kosong pada `kataKunci` serta mengembalikan `[]` jika tidak ada data yang cocok. |
| 3 | `hitungStatistikJadwal(jadwalList)` | Menghitung `{ total, sudah, belum, persentaseSudah }` (persentase dibulatkan ke bilangan bulat `0`–`100`). | Tidak pernah menghasilkan `NaN` akibat pembagian dengan nol. Mengembalikan seluruh nilai `0` untuk array kosong/non-array, dan mengabaikan item dengan status tidak dikenal agar hitungan `sudah`/`belum` tetap akurat. |

---

### 2. Unit Testing (Vitest — Pola Arrange-Act-Assert)

Pengujian dijalankan menggunakan **Vitest** (`npm test`) pada file `src/utils/jadwalUtils.test.js` dengan total **12 test case** (4 test per fungsi, masing-masing mengikuti pola **Arrange-Act-Assert** dengan minimal 1 *happy path* dan kasus tepi/input tidak valid):

- **`validasiFormJadwal` (4 tests):**
  1. *(Happy path)* Menerima input valid, menormalisasi spasi, dan menerapkan nilai default `porsi`.
  2. *(Edge case)* Menolak input saat field wajib hanya berisi spasi.
  3. *(Invalid input)* Menolak format `waktuMakan` tidak valid (`"25:99"`).
  4. *(Invalid input)* Menangani input `null` dengan aman tanpa melempar error.
- **`filterJadwal` (4 tests):**
  1. *(Happy path)* Menyaring kombinasi status `"Belum Makan"` dan kata kunci `"royal"` secara *case-insensitive*.
  2. *(Edge case)* Mengembalikan seluruh data (array baru) saat filter `"Semua"` dan kata kunci hanya spasi.
  3. *(Invalid input)* Mengembalikan `[]` jika daftar input `null`.
  4. *(Edge case)* Mengembalikan `[]` jika tidak ada item yang cocok dengan pencarian.
- **`hitungStatistikJadwal` (4 tests):**
  1. *(Happy path)* Menghitung `total`, `sudah`, `belum`, dan `persentaseSudah` (`67%` untuk 2 dari 3).
  2. *(Edge case)* Mengembalikan seluruh angka `0` tanpa `NaN` saat daftar kosong.
  3. *(Invalid input)* Menangani input `undefined` dengan aman.
  4. *(Edge case)* Mengabaikan item dengan status tidak dikenal tanpa merusak hitungan `sudah`/`belum`.

![Hasil Unit Test Vitest](docs/screenshots/01-unit-test-pass.png)

---

### 3. Audit Performa Awal (Before Optimization)

Audit dijalankan menggunakan **Lighthouse** (preset Mobile, sama seperti tab Lighthouse di Chrome DevTools) terhadap production build (`vite preview` di `http://localhost:4173`) sebelum optimisasi diterapkan:

- **Skor Awal:** Performance **100** | Accessibility **90** | Best Practices **100** | SEO **82**
- **Metrik Awal:** FCP **1.4 s** | LCP **1.4 s** | TBT **0 ms** | CLS **0.026** | Speed Index **1.4 s**
- **3 Rekomendasi Teratas Lighthouse:**
  1. **Render-blocking requests (Est. savings 760 ms):** Stylesheet Google Fonts (`Plus Jakarta Sans`) dimuat secara sinkron dan memblokir proses render awal (~812 ms).
  2. **Network dependency tree & Layout Shift (CLS 0.026):** Pemanggilan API eksternal `https://catfact.ninja/facts?limit=5` memperpanjang rantai jaringan kritis dan memicu pergeseran tata letak pada `<main>` saat loading selesai.
  3. **Reduce unused JavaScript (Est. savings 34 KiB)** serta temuan aksesibilitas (`aria-required-children` pada `role="tablist"` & kontras warna teks) dan SEO (`meta description` belum ada).

![Audit Lighthouse Sebelum Optimisasi](docs/screenshots/02-lighthouse-before.png)

---

### 4. Optimisasi Performa yang Diterapkan

**Dipertahankan (sudah sesuai sebelum perubahan):**
- Penggunaan `key={item.id}` yang stabil pada iterasi `KartuJadwal` di `src/components/DaftarJadwal.jsx`.
- Penggunaan `useCallback` pada `fetchJadwal` di `src/App.jsx`.

**Optimisasi baru yang diterapkan:**
1. **Menghindari Render Ulang Berlebihan di React (`useMemo`, `useCallback`, `React.memo`):**
   - `src/App.jsx`: Membungkus kalkulasi `hitungStatistikJadwal(jadwalList)` dengan `useMemo` serta membungkus `handleTambahJadwal`, `handleToggleStatus`, dan `handleHapusJadwal` dengan `useCallback`.
   - `src/components/DaftarJadwal.jsx`: Membungkus hasil `filterJadwal(...)` dan irisan pagination dengan `useMemo`.
   - `src/components/KartuJadwal.jsx` & `src/components/StatSummary.jsx`: Membungkus komponen dengan `React.memo` agar tidak ikut dirender ulang ketika props tidak berubah.
2. **Debouncing pada Input Pencarian (`src/components/DaftarJadwal.jsx`):**
   - Menambahkan input pencarian (`#cari-jadwal`) dengan *debounce* **300 ms** (`useEffect` + `setTimeout`), sehingga penyaringan daftar tidak dijalankan di setiap ketikan karakter.
3. **Pagination "Muat Lebih Banyak" / Load More (`src/components/DaftarJadwal.jsx`):**
   - Membatasi render awal maksimal **6 jadwal** (`PAGE_SIZE = 6`) dengan tombol **"Muat Lebih Banyak"** untuk daftar data yang panjang agar jumlah node DOM tetap ringan.
4. **Optimisasi Resource Render-Blocking, Stabilitas Layout (CLS), SEO & Aksesibilitas:**
   - `index.html`: Mengubah pemuatan Google Fonts menjadi *non-render-blocking* (`rel="preload" as="style"` + `display=optional`), menambahkan `<link rel="preconnect" href="https://catfact.ninja" crossorigin />`, `<meta name="description">`, dan `lang="id"`.
   - `src/components/FaktaKucing.jsx`: Menambahkan `min-h-[260px]` pada wrapper & state loading untuk mencegah pergeseran tata letak (CLS).
   - `src/components/DaftarJadwal.jsx`, `FormTambahJadwal.jsx`, `StatSummary.jsx`, `KartuJadwal.jsx`: Menambahkan `role="tab"` + `aria-selected` pada tab filter dan meningkatkan kontras warna teks sesuai WCAG AA.

---

### 5. Audit Performa Akhir (After Optimization) & Perbandingan

| Metrik / Kategori | Sebelum Optimisasi | Sesudah Optimisasi | Perubahan |
|-------------------|--------------------|--------------------|-----------|
| **Performance** | 100 | 98 | Tetap di zona hijau (90–100) |
| **Accessibility** | 90 | **100** | **+10 poin** |
| **Best Practices** | 100 | 100 | Stabil (sempurna) |
| **SEO** | 82 | **91** | **+9 poin** |
| **First Contentful Paint (FCP)** | 1.4 s | **0.8 s** | **43% lebih cepat (-0.6 s)** |
| **Speed Index** | 1.4 s | **0.8 s** | **43% lebih cepat (-0.6 s)** |
| **Render-blocking savings** | 760 ms | **100 ms** | **Berkurang 87% (-660 ms)** |
| **Cumulative Layout Shift (CLS)** | 0.026 | **0** | **Pergeseran tata letak nol** |
| **Total Blocking Time (TBT)** | 0 ms | **0 ms** | Stabil (0 ms) |
| **Largest Contentful Paint (LCP)** | 1.4 s | 2.4 s | Tetap zona hijau (< 2.5 s)\* |

> \*Catatan LCP: Pada viewport mobile, elemen LCP adalah teks fakta kucing yang diambil secara asinkron dari API eksternal `catfact.ninja`, sehingga angkanya bervariasi mengikuti latensi jaringan eksternal saat audit berjalan.

**Penjelasan Dampak Optimisasi:**
- Mengubah Google Fonts menjadi *preload* asinkron (`display=optional`) memangkas waktu *render-blocking* dari **760 ms → 100 ms**, sehingga **FCP** dan **Speed Index** langsung membaik drastis dari **1.4 s → 0.8 s**.
- Reservasi tinggi minimum pada komponen `FaktaKucing` menghilangkan lonjakan tata letak ketika data API datang (**CLS turun dari 0.026 → 0**).
- Kombinasi `useMemo`, `useCallback`, `React.memo`, pencarian *debounced* 300 ms, dan pagination *Load More* menjaga *main thread* tetap ringan (**TBT 0 ms**) sekaligus mencegah render ulang berlebih saat jumlah data jadwal bertumbuh.
- Penambahan `role="tab"`, peningkatan kontras warna, serta `<meta name="description">` menaikkan **Accessibility ke 100** dan **SEO ke 91**.

![Audit Lighthouse Sesudah Optimisasi](docs/screenshots/03-lighthouse-after.png)

---

### 6. Tampilan Aplikasi (Desktop & Mobile)

#### Tampilan Desktop (1440×1250)
![Tampilan Desktop](docs/screenshots/04-tampilan-desktop.png)

#### Tampilan Mobile (390×844)
![Tampilan Mobile](docs/screenshots/05-tampilan-mobile.png)
