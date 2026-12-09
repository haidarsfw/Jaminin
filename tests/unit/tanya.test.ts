import { describe, expect, it } from 'vitest'
import { bacaJawaban, izinkan, MODEL, penghitungBaru, PER_HARI, periksaMasukan, susunPesan, tanya, TOKEN_JAWABAN, type MasukanTanya } from '../../api/tanya'

const NOW = Date.parse('2026-12-09T10:47:00+07:00')
const MASUKAN: MasukanTanya = {
  pertanyaan: 'Makan siang di bawah 20 ribu jam 12.15',
  waktu: 'Rabu 9 Desember 2026, 10.47 WIB',
  menu: [
    { id: 'mama-bento--chicken-katsu', nama: 'Chicken Katsu', tenant: 'Mama Bento', harga: 25000, siapkan: 10, jam: 'hari ini 11.05', kategori: 'Makanan' },
    { id: 'dapur-bu-rini--nasi-telur', nama: 'Nasi Telur', tenant: 'Dapur Bu Rini', harga: 15000, siapkan: 8, jam: null, kategori: 'Makanan' },
  ],
  faq: [{ tanya: 'Ada biaya tambahan?', jawab: 'Ada biaya layanan Rp1.000 per pesanan.' }],
}

function permintaan(body: unknown, ip = '1.2.3.4', method = 'POST'): Request {
  return new Request('https://jaminin-demo.vercel.app/api/tanya', {
    method,
    headers: { 'Content-Type': 'application/json', 'x-real-ip': ip },
    body: method === 'POST' ? JSON.stringify(body) : undefined,
  })
}

function deepseekPalsu(isi: string, status = 200) {
  const panggilan: { url: string; body: Record<string, unknown>; auth: string | null }[] = []
  const f = (async (url: string, init: RequestInit) => {
    panggilan.push({ url, body: JSON.parse(String(init.body)), auth: new Headers(init.headers).get('Authorization') })
    return new Response(JSON.stringify({ choices: [{ message: { content: isi } }] }), { status })
  }) as unknown as typeof fetch
  return { f, panggilan }
}

describe('Tanya Jaminin', () => {
  it('memeriksa masukan: pertanyaan paling panjang 300 karakter, id menu aman, angka bulat', () => {
    expect(periksaMasukan(MASUKAN)).toEqual(MASUKAN)
    expect(periksaMasukan({ ...MASUKAN, pertanyaan: 'a'.repeat(301) })).toBeNull()
    expect(periksaMasukan({ ...MASUKAN, pertanyaan: '   ' })).toBeNull()
    expect(periksaMasukan({ ...MASUKAN, menu: [{ ...MASUKAN.menu[0], id: 'Mama Bento' }] })).toBeNull()
    expect(periksaMasukan({ ...MASUKAN, menu: [{ ...MASUKAN.menu[0], harga: 2500.5 }] })).toBeNull()
    expect(periksaMasukan({ ...MASUKAN, menu: [{ ...MASUKAN.menu[0], jam: undefined }] })).toBeNull()
    expect(periksaMasukan({ ...MASUKAN, menu: [] })).toBeNull()
  })

  it('membatasi 10 pertanyaan per 10 menit per IP dan 300 per hari, lalu mulai lagi di hari berikutnya', () => {
    const p = penghitungBaru()
    for (let i = 0; i < 10; i++) expect(izinkan(p, 'a', NOW + i)).toBe(true)
    expect(izinkan(p, 'a', NOW + 11)).toBe(false)
    expect(izinkan(p, 'b', NOW + 12)).toBe(true)
    expect(izinkan(p, 'a', NOW + 10 * 60_000 + 1)).toBe(true)

    const q = penghitungBaru()
    for (let i = 0; i < PER_HARI; i++) expect(izinkan(q, `ip-${i}`, NOW)).toBe(true)
    expect(izinkan(q, 'baru', NOW)).toBe(false)
    expect(izinkan(q, 'baru', NOW + 24 * 3_600_000)).toBe(true)
  })

  it('pesan ke DeepSeek memuat aturan, FAQ, waktu, dan daftar menu', () => {
    const [sistem, pengguna] = susunPesan(MASUKAN)
    expect(sistem.content).toContain('json')
    expect(sistem.content).toContain('Ada biaya tambahan? Ada biaya layanan Rp1.000 per pesanan.')
    expect(sistem.content).toContain('Rabu 9 Desember 2026, 10.47 WIB')
    expect(sistem.content).toContain('mama-bento--chicken-katsu | Chicken Katsu | Makanan | Mama Bento | Rp25.000 | disiapkan 10 menit | siap paling cepat hari ini 11.05')
    expect(sistem.content).toContain('siap paling cepat tidak ada jam ambil hari ini dan besok')
    expect(pengguna).toEqual({ role: 'user', content: MASUKAN.pertanyaan })
  })

  it('hanya meneruskan id menu yang ada di daftar, paling banyak 4, tanpa duplikat', () => {
    const isi = JSON.stringify({ jawaban: ' Coba Nasi Telur. ', menu: ['dapur-bu-rini--nasi-telur', 'menu-karangan', 'dapur-bu-rini--nasi-telur', 'mama-bento--chicken-katsu'] })
    expect(bacaJawaban(isi, MASUKAN.menu)).toEqual({ jawaban: 'Coba Nasi Telur.', menu: ['dapur-bu-rini--nasi-telur', 'mama-bento--chicken-katsu'] })
    expect(bacaJawaban('bukan json', MASUKAN.menu)).toBeNull()
    expect(bacaJawaban(JSON.stringify({ jawaban: '', menu: [] }), MASUKAN.menu)).toBeNull()
  })

  it('memanggil deepseek-flash tanpa mode berpikir, keluaran json, dan paling banyak 400 token', async () => {
    const { f, panggilan } = deepseekPalsu(JSON.stringify({ jawaban: 'Coba Nasi Telur.', menu: ['dapur-bu-rini--nasi-telur'] }))
    const res = await tanya(permintaan(MASUKAN), { kunci: 'kunci-uji', fetch: f, now: NOW, penghitung: penghitungBaru() })
    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({ jawaban: 'Coba Nasi Telur.', menu: ['dapur-bu-rini--nasi-telur'] })
    expect(panggilan).toHaveLength(1)
    expect(panggilan[0].url).toBe('https://api.deepseek.com/chat/completions')
    expect(panggilan[0].auth).toBe('Bearer kunci-uji')
    expect(panggilan[0].body).toMatchObject({ model: MODEL, thinking: { type: 'disabled' }, response_format: { type: 'json_object' }, max_tokens: TOKEN_JAWABAN })
  })

  it('tanpa kunci, saat batas habis, atau saat DeepSeek gagal: tidak tersedia, tanpa jawaban palsu', async () => {
    const { f, panggilan } = deepseekPalsu('{}')
    const env = { fetch: f, now: NOW, penghitung: penghitungBaru() }
    const tanpaKunci = await tanya(permintaan(MASUKAN), env)
    expect(tanpaKunci.status).toBe(503)
    expect(await tanpaKunci.json()).toEqual({ galat: 'tidak_tersedia' })
    expect(panggilan).toHaveLength(0)

    const gagal = await tanya(permintaan(MASUKAN), { ...env, kunci: 'k', fetch: deepseekPalsu('x', 500).f })
    expect(gagal.status).toBe(503)

    const p = penghitungBaru()
    for (let i = 0; i < 10; i++) izinkan(p, '9.9.9.9', NOW)
    const batas = await tanya(permintaan(MASUKAN, '9.9.9.9'), { ...env, kunci: 'k', penghitung: p })
    expect(batas.status).toBe(429)
    expect(panggilan).toHaveLength(0)

    expect((await tanya(permintaan(MASUKAN, '1.1.1.1', 'GET'), { ...env, kunci: 'k' })).status).toBe(405)
    expect((await tanya(permintaan({ ...MASUKAN, pertanyaan: '' }), { ...env, kunci: 'k' })).status).toBe(400)
  })
})
