import { useState } from 'react';
import API_BASE_URL, { AI_APP_TOKEN } from '../config/api';

/**
 * Komponen FormTambahJadwal
 * Merupakan Controlled Component untuk menginput data jadwal makan baru.
 * Didesain menggunakan Tailwind CSS utility classes.
 * @param {Object} props
 * @param {Function} props.onTambahJadwal - Callback saat jadwal baru disubmit
 */
function FormTambahJadwal({ onTambahJadwal }) {
  // State untuk setiap input (Controlled Component)
  const [namaHewan, setNamaHewan] = useState('');
  const [jenisHewan, setJenisHewan] = useState('Kucing');
  const [waktuMakan, setWaktuMakan] = useState('');
  const [jenisMakanan, setJenisMakanan] = useState('');
  const [porsi, setPorsi] = useState('');
  const [status, setStatus] = useState('Belum Diberi Makan');
  const [errorMsg, setErrorMsg] = useState('');

  // State untuk asisten AI (draf sementara / human-in-the-loop)
  const [aiInput, setAiInput] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiNotice, setAiNotice] = useState('');

  // Handle generate draf jadwal dari teks bebas via backend AI
  const handleGenerateDraftAI = async () => {
    if (!aiInput.trim() || aiInput.trim().length < 3) {
      setErrorMsg('Masukkan minimal 3 karakter teks untuk dibuatkan draf oleh AI.');
      setAiNotice('');
      return;
    }

    setAiLoading(true);
    setErrorMsg('');
    setAiNotice('');

    try {
      const res = await fetch(`${API_BASE_URL}/ai/parse-jadwal`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-app-token': AI_APP_TOKEN,
        },
        body: JSON.stringify({ teks: aiInput }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.message || 'Gagal memproses draf AI.');
      }

      // Hanya isi form sebagai draf (tidak langsung simpan ke database)
      setNamaHewan(data.namaHewan || '');
      setJenisHewan(data.jenisHewan || 'Lainnya');
      setWaktuMakan(data.waktuMakan || '08:00');
      setJenisMakanan(data.jenisMakanan || '');
      setPorsi(data.porsi || '');
      setStatus(data.status || 'Belum Diberi Makan');

      setAiNotice(
        data.fallback
          ? 'Output AI tidak sesuai format, draf diisi dengan nilai default aman. Silakan periksa sebelum menyimpan.'
          : 'Draf AI berhasil diisi ke form. Periksa kembali lalu klik "Simpan Jadwal Makan".',
      );
    } catch (err) {
      setErrorMsg(err.message || 'Terjadi kesalahan saat menghubungi layanan AI.');
    } finally {
      setAiLoading(false);
    }
  };

  // Handle pengiriman form
  const handleSubmit = (e) => {
    e.preventDefault();

    // Validasi input sederhana
    if (!namaHewan.trim() || !waktuMakan.trim() || !jenisMakanan.trim()) {
      setErrorMsg('Mohon lengkapi Nama Hewan, Waktu Makan, dan Jenis Makanan!');
      return;
    }

    // Buat objek data jadwal makan baru
    const dataBaru = {
      namaHewan: namaHewan.trim(),
      jenisHewan,
      waktuMakan,
      jenisMakanan: jenisMakanan.trim(),
      porsi: porsi.trim() ? porsi.trim() : '1 Porsi Standar',
      status,
    };

    // Kirim data ke komponen induk (App.jsx)
    onTambahJadwal(dataBaru);

    // Reset input form ke nilai awal
    setNamaHewan('');
    setJenisHewan('Kucing');
    setWaktuMakan('');
    setJenisMakanan('');
    setPorsi('');
    setStatus('Belum Diberi Makan');
    setErrorMsg('');
    setAiNotice('');
    setAiInput('');
  };

  return (
    <aside className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm">
      <div className="border-b border-slate-100 pb-4 mb-5">
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          Tambah Jadwal Makan
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Isi formulir di bawah untuk menambahkan pengingat makan baru.
        </p>
      </div>

      {/* Asisten AI: Buat draf dari teks bebas (Human-in-the-loop) */}
      <div className="bg-slate-50/70 border border-slate-200 rounded-xl p-3.5 mb-5">
        <label htmlFor="aiInput" className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wide">
          Buat Draf Otomatis (AI)
        </label>
        <div className="flex gap-2">
          <input
            id="aiInput"
            type="text"
            className="w-full px-3 py-2 text-xs sm:text-sm text-slate-800 bg-white border border-slate-200 rounded-xl outline-none focus:border-teal-600 focus:ring-3 focus:ring-teal-500/15 transition-all duration-150 placeholder:text-slate-400"
            placeholder="Contoh: Mimi kucing makan Whiskas 1 sachet jam 07:00"
            value={aiInput}
            onChange={(e) => setAiInput(e.target.value)}
            disabled={aiLoading}
          />
          <button
            type="button"
            onClick={handleGenerateDraftAI}
            disabled={aiLoading}
            className="shrink-0 bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white font-bold px-3.5 py-2 rounded-xl text-xs transition-all duration-150 cursor-pointer"
          >
            {aiLoading ? 'Memproses...' : 'Buat Draf'}
          </button>
        </div>
        {aiNotice && (
          <p className="text-xs text-teal-700 font-medium mt-2" role="status">
            {aiNotice}
          </p>
        )}
      </div>

      {/* Pesan Kesalahan / Validasi jika ada field kosong */}
      {errorMsg && (
        <div className="bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold p-3 rounded-xl mb-4 flex items-center gap-2" role="alert">
          <span>⚠️</span> {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Input Nama Hewan */}
        <div>
          <label htmlFor="namaHewan" className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wide">
            Nama Hewan <span className="text-rose-500">*</span>
          </label>
          <input
            id="namaHewan"
            type="text"
            className="w-full px-3.5 py-2.5 text-sm text-slate-800 bg-slate-50/70 border border-slate-200 rounded-xl outline-none focus:bg-white focus:border-teal-600 focus:ring-3 focus:ring-teal-500/15 transition-all duration-150 placeholder:text-slate-400"
            placeholder="Contoh: Mimi, Bobi, Milo"
            value={namaHewan}
            onChange={(e) => setNamaHewan(e.target.value)}
          />
        </div>

        {/* Input Jenis Hewan & Waktu Makan (2 Kolom) */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="jenisHewan" className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wide">
              Jenis Hewan <span className="text-rose-500">*</span>
            </label>
            <select
              id="jenisHewan"
              className="w-full px-3 py-2.5 text-sm text-slate-800 bg-slate-50/70 border border-slate-200 rounded-xl outline-none focus:bg-white focus:border-teal-600 focus:ring-3 focus:ring-teal-500/15 transition-all duration-150"
              value={jenisHewan}
              onChange={(e) => setJenisHewan(e.target.value)}
            >
              <option value="Kucing">🐱 Kucing</option>
              <option value="Anjing">🐶 Anjing</option>
              <option value="Burung">🦜 Burung</option>
              <option value="Kelinci">🐰 Kelinci</option>
              <option value="Hamster">🐹 Hamster</option>
              <option value="Ikan">🐠 Ikan</option>
              <option value="Lainnya">🐾 Lainnya</option>
            </select>
          </div>

          <div>
            <label htmlFor="waktuMakan" className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wide">
              Waktu Makan <span className="text-rose-500">*</span>
            </label>
            <input
              id="waktuMakan"
              type="time"
              className="w-full px-3 py-2.5 text-sm text-slate-800 bg-slate-50/70 border border-slate-200 rounded-xl outline-none focus:bg-white focus:border-teal-600 focus:ring-3 focus:ring-teal-500/15 transition-all duration-150"
              value={waktuMakan}
              onChange={(e) => setWaktuMakan(e.target.value)}
            />
          </div>
        </div>

        {/* Input Jenis Makanan */}
        <div>
          <label htmlFor="jenisMakanan" className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wide">
            Jenis Makanan <span className="text-rose-500">*</span>
          </label>
          <input
            id="jenisMakanan"
            type="text"
            className="w-full px-3.5 py-2.5 text-sm text-slate-800 bg-slate-50/70 border border-slate-200 rounded-xl outline-none focus:bg-white focus:border-teal-600 focus:ring-3 focus:ring-teal-500/15 transition-all duration-150 placeholder:text-slate-400"
            placeholder="Contoh: Whiskas Tuna / Royal Canin"
            value={jenisMakanan}
            onChange={(e) => setJenisMakanan(e.target.value)}
          />
        </div>

        {/* Input Takaran / Porsi & Status Awal */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="porsi" className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wide">
              Takaran / Porsi
            </label>
            <input
              id="porsi"
              type="text"
              className="w-full px-3 py-2.5 text-sm text-slate-800 bg-slate-50/70 border border-slate-200 rounded-xl outline-none focus:bg-white focus:border-teal-600 focus:ring-3 focus:ring-teal-500/15 transition-all duration-150 placeholder:text-slate-400"
              placeholder="Contoh: 1 sachet"
              value={porsi}
              onChange={(e) => setPorsi(e.target.value)}
            />
          </div>

          <div>
            <label htmlFor="status" className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wide">
              Status Awal
            </label>
            <select
              id="status"
              className="w-full px-3 py-2.5 text-sm text-slate-800 bg-slate-50/70 border border-slate-200 rounded-xl outline-none focus:bg-white focus:border-teal-600 focus:ring-3 focus:ring-teal-500/15 transition-all duration-150"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="Belum Diberi Makan">Belum Diberi Makan</option>
              <option value="Sudah Diberi Makan">Sudah Diberi Makan</option>
            </select>
          </div>
        </div>

        {/* Tombol Simpan */}
        <button
          type="submit"
          id="btn-tambah-jadwal"
          className="w-full bg-teal-600 hover:bg-teal-700 active:scale-[0.99] text-white font-bold py-3 px-4 rounded-xl text-sm transition-all duration-150 shadow-sm shadow-teal-700/20 flex items-center justify-center gap-2 cursor-pointer mt-2"
        >
          <span>+</span> Simpan Jadwal Makan
        </button>
      </form>
    </aside>
  );
}

export default FormTambahJadwal;
