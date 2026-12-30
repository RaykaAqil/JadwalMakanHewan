import { useState, useEffect, useMemo } from 'react';
import KartuJadwal from './KartuJadwal';
import { filterJadwal } from '../utils/jadwalUtils';

const PAGE_SIZE = 6;
const DEBOUNCE_MS = 300;

/**
 * Komponen DaftarJadwal
 * Menampung dan merender list jadwal menggunakan iterasi .map() dari array data.
 * Memiliki fitur conditional rendering apabila data jadwal masih kosong.
 * Didesain menggunakan Tailwind CSS utility classes.
@param {Object} props
@param {Array} props.jadwalList - Array daftar objek jadwal makan hewan
@param {Function} props.onToggleStatus - Handler untuk mengubah status makan
@param {Function} props.onHapus - Handler untuk menghapus jadwal
 */
function DaftarJadwal({ jadwalList, onToggleStatus, onHapus }) {
  // State untuk filter tampilan (Semua, Belum Makan, Sudah Makan)
  const [filter, setFilter] = useState('Semua');
  // State pencarian dengan debounce 300ms agar tidak memfilter di setiap ketikan
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  // State pagination "Muat Lebih Banyak"
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput);
      setVisibleCount(PAGE_SIZE);
    }, DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [searchInput]);

  // Memoize hasil filter & pencarian
  const filteredList = useMemo(
    () => filterJadwal(jadwalList, filter, debouncedSearch),
    [jadwalList, filter, debouncedSearch],
  );

  // Potong daftar sesuai pagination saat ini
  const visibleList = useMemo(
    () => filteredList.slice(0, visibleCount),
    [filteredList, visibleCount],
  );

  const hasMore = visibleCount < filteredList.length;

  const handleFilterChange = (nextFilter) => {
    setFilter(nextFilter);
    setVisibleCount(PAGE_SIZE);
  };

  return (
    <section className="space-y-4">
      {/* Header Bagian Daftar & Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-1">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Daftar Jadwal Makan</h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Menampilkan {filteredList.length} dari total {jadwalList.length} jadwal
          </p>
        </div>

        {/* Filter Tab Kategori */}
        {jadwalList.length > 0 && (
          <div
            className="inline-flex self-start sm:self-auto bg-white p-1 rounded-full border border-slate-200/90 shadow-2xs"
            role="tablist"
            aria-label="Filter status jadwal makan"
          >
            <button
              type="button"
              role="tab"
              aria-selected={filter === 'Semua'}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${filter === 'Semua'
                ? 'bg-teal-700 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              onClick={() => handleFilterChange('Semua')}
            >
              Semua ({jadwalList.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={filter === 'Belum Makan'}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${filter === 'Belum Makan'
                ? 'bg-teal-700 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              onClick={() => handleFilterChange('Belum Makan')}
            >
              Belum Makan
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={filter === 'Sudah Makan'}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${filter === 'Sudah Makan'
                ? 'bg-teal-700 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              onClick={() => handleFilterChange('Sudah Makan')}
            >
              Sudah Makan
            </button>
          </div>
        )}
      </div>

      {/* Input Pencarian dengan Debounce 300ms */}
      {jadwalList.length > 0 && (
        <div>
          <label htmlFor="cari-jadwal" className="sr-only">
            Cari jadwal makan hewan
          </label>
          <input
            id="cari-jadwal"
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Cari nama hewan, jenis hewan, atau makanan..."
            className="w-full px-4 py-2.5 text-sm text-slate-800 bg-white border border-slate-200 rounded-xl outline-none focus:border-teal-700 focus:ring-3 focus:ring-teal-500/15 transition-all placeholder:text-slate-500"
          />
        </div>
      )}

      {/* CONDITIONAL RENDERING: 
          1. Jika array utama jadwalList kosong, tampilkan teks wajib sesuai tugas:
             "Belum ada data jadwal makan hewan."
      */}
      {jadwalList.length === 0 ? (
        <div className="bg-white border-2 border-dashed border-slate-200 rounded-2xl p-10 text-center flex flex-col items-center justify-center">
          <div className="w-14 h-14 rounded-full bg-slate-100 flex items-center justify-center text-2xl mb-3">
          </div>
          <p className="text-base font-bold text-slate-800 mb-1">
            Belum ada data jadwal makan hewan.
          </p>
          <p className="text-xs sm:text-sm text-slate-500 max-w-sm">
            Silakan tambahkan jadwal makan baru melalui formulir di samping untuk mulai memantau nutrisi hewan.
          </p>
        </div>
      ) : filteredList.length === 0 ? (
        /* Jika filter tidak menghasilkan data */
        <div className="bg-white border-2 border-dashed border-slate-200 rounded-2xl p-10 text-center flex flex-col items-center justify-center">
          <div className="w-14 h-14 rounded-full bg-slate-100 flex items-center justify-center text-2xl mb-3">
            🔍
          </div>
          <p className="text-base font-bold text-slate-800 mb-1">
            Tidak ada jadwal makan untuk filter &quot;{filter}&quot;.
          </p>
          <p className="text-xs sm:text-sm text-slate-500 max-w-sm">
            Coba pilih filter &quot;Semua&quot; untuk melihat seluruh jadwal makan hewan.
          </p>
        </div>
      ) : (
        /* 2. Jika ada data, lakukan render list dengan .map() dan unique key + Load More */
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4">
            {visibleList.map((item) => (
              <KartuJadwal
                key={item.id}
                jadwal={item}
                onToggleStatus={onToggleStatus}
                onHapus={onHapus}
              />
            ))}
          </div>

          {hasMore && (
            <div className="flex justify-center pt-2">
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                className="bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs sm:text-sm px-5 py-2.5 rounded-xl border border-slate-200 shadow-xs transition-colors cursor-pointer"
              >
                Muat Lebih Banyak ({filteredList.length - visibleCount} tersisa)
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

export default DaftarJadwal;
