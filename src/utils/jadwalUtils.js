const TIME_24H_REGEX = /^([01]\d|2[0-3]):([0-5]\d)$/;

/**
 * Validasi dan normalisasi input form tambah jadwal makan hewan.
 */
export function validasiFormJadwal(input) {
  if (!input || typeof input !== 'object') {
    return {
      valid: false,
      error: 'Data formulir tidak valid.',
      data: null,
    };
  }

  const namaHewan = typeof input.namaHewan === 'string' ? input.namaHewan.trim() : '';
  const waktuMakan = typeof input.waktuMakan === 'string' ? input.waktuMakan.trim() : '';
  const jenisMakanan = typeof input.jenisMakanan === 'string' ? input.jenisMakanan.trim() : '';

  if (!namaHewan || !waktuMakan || !jenisMakanan) {
    return {
      valid: false,
      error: 'Mohon lengkapi Nama Hewan, Waktu Makan, dan Jenis Makanan!',
      data: null,
    };
  }

  if (!TIME_24H_REGEX.test(waktuMakan)) {
    return {
      valid: false,
      error: 'Format Waktu Makan harus HH:MM (00:00 - 23:59).',
      data: null,
    };
  }

  const jenisHewan =
    typeof input.jenisHewan === 'string' && input.jenisHewan.trim()
      ? input.jenisHewan.trim()
      : 'Kucing';
  const porsi =
    typeof input.porsi === 'string' && input.porsi.trim()
      ? input.porsi.trim()
      : '1 Porsi Standar';
  const status =
    input.status === 'Sudah Diberi Makan'
      ? 'Sudah Diberi Makan'
      : 'Belum Diberi Makan';

  return {
    valid: true,
    error: '',
    data: {
      namaHewan,
      jenisHewan,
      waktuMakan,
      jenisMakanan,
      porsi,
      status,
    },
  };
}

/**
 * Menyaring daftar jadwal berdasarkan tab status dan kata kunci pencarian.
 */
export function filterJadwal(jadwalList, filterStatus = 'Semua', kataKunci = '') {
  if (!Array.isArray(jadwalList)) return [];

  const query = typeof kataKunci === 'string' ? kataKunci.trim().toLowerCase() : '';

  return jadwalList.filter((item) => {
    if (!item || typeof item !== 'object') return false;

    const cocokStatus =
      filterStatus === 'Belum Makan'
        ? item.status === 'Belum Diberi Makan'
        : filterStatus === 'Sudah Makan'
          ? item.status === 'Sudah Diberi Makan'
          : true;

    if (!cocokStatus) return false;
    if (!query) return true;

    const bidangCari = [item.namaHewan, item.jenisHewan, item.jenisMakanan]
      .filter((val) => typeof val === 'string')
      .join(' ')
      .toLowerCase();

    return bidangCari.includes(query);
  });
}

/**
 * Menghitung ringkasan statistik jadwal makan hewan.
 */
export function hitungStatistikJadwal(jadwalList) {
  if (!Array.isArray(jadwalList) || jadwalList.length === 0) {
    return { total: 0, sudah: 0, belum: 0, persentaseSudah: 0 };
  }

  let sudah = 0;
  let belum = 0;

  for (const item of jadwalList) {
    if (item?.status === 'Sudah Diberi Makan') sudah += 1;
    else if (item?.status === 'Belum Diberi Makan') belum += 1;
  }

  const total = jadwalList.length;
  const persentaseSudah = Math.round((sudah / total) * 100);

  return { total, sudah, belum, persentaseSudah };
}
