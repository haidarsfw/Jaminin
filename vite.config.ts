/// <reference types="vitest/config" />
import { fileURLToPath, URL } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import { tanstackRouter } from '@tanstack/router-plugin/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// Saat `npm run dev`, /api/tanya dijalankan dari api/tanya.ts seperti di Vercel. Tanpa DEEPSEEK_API_KEY di
// lingkungan, jawabannya 503 dan aplikasi menampilkan "Tanya Jaminin sedang tidak tersedia."
function apiLokal(): Plugin {
  return {
    name: 'jaminin-api-lokal',
    configureServer(server) {
      server.middlewares.use('/api/tanya', (req, res) => {
        const potongan: Buffer[] = []
        req.on('data', (c: Buffer) => potongan.push(c))
        req.on('end', async () => {
          const mod = (await server.ssrLoadModule('/api/tanya.ts')) as { default: { fetch: (r: Request) => Promise<Response> } }
          const headers = new Headers()
          for (const [k, v] of Object.entries(req.headers)) if (typeof v === 'string') headers.set(k, v)
          const body = req.method === 'POST' ? Buffer.concat(potongan) : undefined
          const jawab = await mod.default.fetch(new Request(`http://localhost${req.originalUrl ?? '/api/tanya'}`, { method: req.method, headers, body }))
          res.statusCode = jawab.status
          jawab.headers.forEach((v, k) => res.setHeader(k, v))
          res.end(Buffer.from(await jawab.arrayBuffer()))
        })
      })
    },
  }
}

export default defineConfig({
  plugins: [
    apiLokal(),
    tanstackRouter({ target: 'react', autoCodeSplitting: true }),
    react(),
    tailwindcss(),
    VitePWA({
      strategies: 'injectManifest',
      srcDir: 'src',
      filename: 'sw.ts',
      registerType: 'autoUpdate',
      injectRegister: false,
      includeAssets: ['favicon.svg', 'icons/apple-touch-icon.png'],
      manifest: {
        id: '/',
        name: 'jaminin',
        short_name: 'jaminin',
        description: 'Pesan dulu, ambil tanpa antre. Pesan makanan dan minuman kantin BINUS @Bekasi dengan jam ambil tiap 5 menit.',
        lang: 'id',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#27323f',
        theme_color: '#27323f',
        icons: [
          { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: '/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      injectManifest: {
        globPatterns: ['**/*.{js,css,html,svg,png,webp,woff2,mp3}'],
        // Gambar pembuka hanya diambil iOS saat dipasang ke layar utama, jadi tidak perlu ikut disimpan untuk tanpa sinyal.
        // html2canvas dan purify ikut terbawa jsPDF untuk fitur HTML ke PDF yang tidak dipakai laporan penjual.
        globIgnores: ['splash/**', 'poster/**', 'assets/html2canvas-*.js', 'assets/purify.es-*.js'],
      },
      devOptions: {
        enabled: false,
        type: 'module',
      },
    }),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    port: 5173,
    strictPort: true,
  },
  // Pustaka yang dimuat saat tombol ditekan disiapkan sejak server dev menyala. Tanpa ini, Vite baru menemukannya
  // saat Unduh atau Pindai QR ditekan lalu memuat ulang halaman, dan tekanan pertama hilang.
  optimizeDeps: {
    include: ['jspdf', 'jspdf-autotable', 'fflate', 'qr-scanner'],
  },
  test: {
    include: ['tests/unit/**/*.test.ts'],
    environment: 'node',
  },
})
