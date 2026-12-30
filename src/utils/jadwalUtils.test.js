import { describe, it, expect } from 'vitest';
import {
  validasiFormJadwal,
  filterJadwal,
  hitungStatistikJadwal,
} from './jadwalUtils';

describe('validasiFormJadwal', () => {
  it('menerima input valid dan menormalisasi spasi serta nilai default porsi (happy path)', () => {
    // Arrange
    const input = {
      namaHewan: '  Mimi  ',
      jenisHewan: 'Kucing',
      waktuMakan: '07:30',
      jenisMakanan: '  Whiskas Tuna  ',
      porsi: '   ',
      status: 'Belum Diberi Makan',
    };

    // Act
    const hasil = validasiFormJadwal(input);

    // Assert
    expect(hasil.valid).toBe(true);
    expect(hasil.error).toBe('');
    expect(hasil.data).toEqual({
      namaHewan: 'Mimi',
      jenisHewan: 'Kucing',
      waktuMakan: '07:30',
      jenisMakanan: 'Whiskas Tuna',
      porsi: '1 Porsi Standar',
      status: 'Belum Diberi Makan',
    });
  });

  it('menolak input jika salah satu field wajib kosong atau hanya berisi spasi (edge case)', () => {
    // Arrange
    const input = {
      namaHewan: '   ',
      jenisHewan: 'Anjing',
      waktuMakan: '08:00',
      jenisMakanan: 'Royal Canin',
    };

    // Act
    const hasil = validasiFormJadwal(input);

    // Assert
    expect(hasil.valid).toBe(false);
    expect(hasil.data).toBeNull();
    expect(hasil.error).toContain('Mohon lengkapi');
  });

  it('menolak format waktu makan yang tidak valid seperti 25:99 (invalid input)', () => {
    // Arrange
    const input = {
      namaHewan: 'Bobi',
      jenisHewan: 'Anjing',
      waktuMakan: '25:99',
      jenisMakanan: 'Pedigree',
    };

    // Act
    const hasil = validasiFormJadwal(input);

    // Assert
    expect(hasil.valid).toBe(false);
    expect(hasil.data).toBeNull();
    expect(hasil.error).toContain('HH:MM');
  });

  it('menangani input null dengan aman tanpa melempar error (invalid input)', () => {
    // Arrange
    const input = null;

    // Act
    const hasil = validasiFormJadwal(input);

    // Assert
    expect(hasil.valid).toBe(false);
    expect(hasil.data).toBeNull();
  });
});

describe('filterJadwal', () => {
  const sampleData = [
    {
      id: 1,
      namaHewan: 'Ubi',
      jenisHewan: 'Kucing',
      jenisMakanan: 'Whiskas Wet Food Tuna',
      status: 'Sudah Diberi Makan',
    },
    {
      id: 2,
      namaHewan: 'Bobi',
      jenisHewan: 'Anjing',
      jenisMakanan: 'Royal Canin Mini',
      status: 'Belum Diberi Makan',
    },
    {
      id: 3,
      namaHewan: 'Milo',
      jenisHewan: 'Kelinci',
      jenisMakanan: 'Pelet Rumput Timothy',
      status: 'Belum Diberi Makan',
    },
  ];

  it('menyaring berdasarkan status dan kata kunci secara case-insensitive (happy path)', () => {
    // Arrange
    const status = 'Belum Makan';
    const kataKunci = 'royal';

    // Act
    const hasil = filterJadwal(sampleData, status, kataKunci);

    // Assert
    expect(hasil).toHaveLength(1);
    expect(hasil[0].namaHewan).toBe('Bobi');
  });

  it('mengembalikan semua data ketika filter "Semua" dan kata kunci hanya spasi (edge case)', () => {
    // Arrange
    const status = 'Semua';
    const kataKunci = '   ';

    // Act
    const hasil = filterJadwal(sampleData, status, kataKunci);

    // Assert
    expect(hasil).toHaveLength(3);
    expect(hasil).not.toBe(sampleData);
  });

  it('mengembalikan array kosong jika daftar tidak valid / null (invalid input)', () => {
    // Arrange
    const daftarTidakValid = null;

    // Act
    const hasil = filterJadwal(daftarTidakValid, 'Semua', 'ubi');

    // Assert
    expect(hasil).toEqual([]);
  });

  it('mengembalikan array kosong jika tidak ada jadwal yang cocok dengan pencarian (edge case)', () => {
    // Arrange
    const kataKunci = 'hamster tidak ada';

    // Act
    const hasil = filterJadwal(sampleData, 'Semua', kataKunci);

    // Assert
    expect(hasil).toEqual([]);
  });
});

describe('hitungStatistikJadwal', () => {
  it('menghitung total, sudah, belum, dan persentase dengan benar (happy path)', () => {
    // Arrange
    const jadwalList = [
      { id: 1, status: 'Sudah Diberi Makan' },
      { id: 2, status: 'Sudah Diberi Makan' },
      { id: 3, status: 'Belum Diberi Makan' },
    ];

    // Act
    const hasil = hitungStatistikJadwal(jadwalList);

    // Assert
    expect(hasil).toEqual({
      total: 3,
      sudah: 2,
      belum: 1,
      persentaseSudah: 67,
    });
  });

  it('mengembalikan semua 0 tanpa NaN saat daftar jadwal kosong (edge case)', () => {
    // Arrange
    const jadwalKosong = [];

    // Act
    const hasil = hitungStatistikJadwal(jadwalKosong);

    // Assert
    expect(hasil).toEqual({
      total: 0,
      sudah: 0,
      belum: 0,
      persentaseSudah: 0,
    });
  });

  it('menangani input non-array seperti undefined dengan aman (invalid input)', () => {
    // Arrange
    const inputSalah = undefined;

    // Act
    const hasil = hitungStatistikJadwal(inputSalah);

    // Assert
    expect(hasil).toEqual({
      total: 0,
      sudah: 0,
      belum: 0,
      persentaseSudah: 0,
    });
  });

  it('mengabaikan status tidak dikenal tanpa merusak hitungan sudah dan belum (edge case)', () => {
    // Arrange
    const jadwalCampuran = [
      { id: 1, status: 'Sudah Diberi Makan' },
      { id: 2, status: 'Status Tidak Dikenal' },
    ];

    // Act
    const hasil = hitungStatistikJadwal(jadwalCampuran);

    // Assert
    expect(hasil).toEqual({
      total: 2,
      sudah: 1,
      belum: 0,
      persentaseSudah: 50,
    });
  });
});
