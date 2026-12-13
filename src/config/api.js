// Konfigurasi URL Backend API
// Ganti dengan URL backend jika di-deploy ke server berbeda
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

// Token autentikasi sederhana untuk endpoint AI backend (bukan API Key AI)
export const AI_APP_TOKEN =
  import.meta.env.VITE_AI_APP_TOKEN || 'jadwalhewan-local-token';

export default API_BASE_URL;

