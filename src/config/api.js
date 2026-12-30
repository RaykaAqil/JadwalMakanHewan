// Konfigurasi URL Backend API (diisi lewat VITE_API_URL saat build/deploy)
const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:3001'
).replace(/\/+$/, '');

// Token autentikasi untuk endpoint AI backend (wajib disetel via VITE_AI_APP_TOKEN)
export const AI_APP_TOKEN = import.meta.env.VITE_AI_APP_TOKEN || '';

export default API_BASE_URL;

