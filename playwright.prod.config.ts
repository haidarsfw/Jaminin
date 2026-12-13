import base from './playwright.config'

// Menjalankan uji ujung ke ujung yang sama terhadap situs produksi, tanpa server dev.
// Service worker diblok supaya tiruan /api/tanya di uji tetap tertangkap.
export default {
  ...base,
  use: { ...base.use, baseURL: 'https://jaminin-demo.vercel.app', serviceWorkers: 'block' as const },
  webServer: undefined,
}
