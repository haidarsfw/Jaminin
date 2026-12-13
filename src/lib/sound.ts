// Efek suara memakai berkas pendek tema halus (soft) dari earshot, pilihan Haidar 13 Desember 2026, di public/suara, ikut disimpan service worker jadi tetap jalan tanpa sinyal. Suara buatan Web Audio yang lama (RESEP)
// tetap ada sebagai cadangan: dipakai selama berkas belum termuat, dan semuanya kembali ke suara lama kalau
// PAKAI_BERKAS diubah ke false. Browser hanya mengizinkan bunyi setelah ada ketukan, jadi suara dinyalakan pada
// ketukan pertama di mana pun dalam aplikasi.
// Bawaannya nyala untuk semua peran dan bisa dimatikan di halaman Akun (pilihan Haidar, 6 Desember 2026).
import { useSyncExternalStore } from 'react'

const KEY = 'jaminin:bunyi'
let audio: AudioContext | null = null
let nyala = baca()
const listeners = new Set<() => void>()

function baca(): boolean {
  try {
    return localStorage.getItem(KEY) !== 'mati'
  } catch {
    return true
  }
}

const PAKAI_BERKAS = true

// Nama berkas di public/suara.
const BERKAS = [
  'tambah',
  'kurang',
  'hapus',
  'kirim',
  'terima',
  'sakelar_nyala',
  'sakelar_mati',
  'roda',
  'kode_buka',
  'kode_tutup',
  'berhasil',
  'gagal',
  'siap',
  'kabar',
  'batal',
  'masak',
  'tandai_siap',
  'serah',
  'toko_tutup',
  'toko_buka',
  'pesanan_baru',
] as const
type NamaBerkas = (typeof BERKAS)[number]
const termuat = new Map<NamaBerkas, { buf: AudioBuffer; mulai: number }>()
let muatDimulai = false

// Encoder mp3 menambah jeda hening di awal; bunyi dimulai dari sampel pertama yang terdengar supaya ketukan tidak telat.
function awalBunyi(buf: AudioBuffer): number {
  const d = buf.getChannelData(0)
  for (let i = 0; i < d.length; i++) if (Math.abs(d[i]) > 0.004) return Math.max(0, i / buf.sampleRate - 0.002)
  return 0
}

function muatBerkas(ctx: AudioContext): void {
  if (!PAKAI_BERKAS || muatDimulai) return
  muatDimulai = true
  for (const nama of BERKAS) {
    fetch(`/suara/${nama}.mp3`)
      .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(r.statusText))))
      .then((b) => ctx.decodeAudioData(b))
      .then((buf) => termuat.set(nama, { buf, mulai: awalBunyi(buf) }))
      // Gagal dimuat (misalnya tanpa sinyal di kunjungan pertama): bunyi itu memakai suara buatan.
      .catch(() => undefined)
  }
}

function unlock(): void {
  try {
    audio = audio ?? new AudioContext()
    muatBerkas(audio)
    // Firefox menolak resume() kalau halaman ditinggal sebelum selesai; penolakan itu wajar dan tidak perlu dicatat.
    if (audio.state !== 'running') audio.resume().catch(() => undefined)
  } catch {
    audio = null
  }
}

if (typeof window !== 'undefined') {
  window.addEventListener('pointerdown', unlock, { passive: true })
  window.addEventListener('keydown', unlock)
  window.addEventListener('storage', (e) => {
    if (e.key !== KEY) return
    nyala = baca()
    for (const fn of listeners) fn()
  })
}

export function audioReady(): boolean {
  return !!audio && audio.state === 'running'
}

export function setBunyi(on: boolean): void {
  nyala = on
  try {
    localStorage.setItem(KEY, on ? 'nyala' : 'mati')
  } catch {
    // Mode privat: pilihan berlaku selama halaman terbuka.
  }
  for (const fn of listeners) fn()
}

export function useBunyi(): boolean {
  return useSyncExternalStore(
    (fn) => {
      listeners.add(fn)
      return () => listeners.delete(fn)
    },
    () => nyala,
    () => true,
  )
}

// Android memakai navigator.vibrate. iPhone tidak punya API getar untuk web; Safari iOS 18 ke atas memberi satu ketukan
// haptic saat sakelar <input switch> diketuk, jadi sakelar tersembunyi diketuk lewat kode di dalam ketukan pengguna.
// Cara ini tidak resmi dan hanya bisa dipastikan di iPhone sungguhan. iPad dan trackpad tidak punya getar untuk web.
const IPHONE = typeof navigator !== 'undefined' && /iPhone/.test(navigator.userAgent) && !('vibrate' in navigator)
let sakelarGetar: HTMLLabelElement | null = null

function ketukIphone(): void {
  if (!sakelarGetar) {
    const label = document.createElement('label')
    label.setAttribute('aria-hidden', 'true')
    label.style.cssText = 'position:fixed;top:0;left:0;width:1px;height:1px;overflow:hidden;opacity:0;pointer-events:none'
    const input = document.createElement('input')
    input.type = 'checkbox'
    input.setAttribute('switch', '')
    input.tabIndex = -1
    label.append(input)
    sakelarGetar = label
  }
  // Selama dialog modal terbuka, isi di luarnya tidak aktif (inert), jadi sakelar dipindah ke dialog teratas.
  const terbuka = document.querySelectorAll('dialog[open]')
  const wadah = terbuka[terbuka.length - 1] ?? document.body
  if (sakelarGetar.parentElement !== wadah) wadah.append(sakelarGetar)
  sakelarGetar.click()
}

function getar(pola: number[]): void {
  const aktif = typeof navigator === 'undefined' ? undefined : navigator.userActivation
  if (!aktif?.hasBeenActive) return
  if (IPHONE) {
    if (aktif.isActive) ketukIphone()
  } else if ('vibrate' in navigator) navigator.vibrate(pola)
}

type Ctx = BaseAudioContext
type Keluar = AudioNode

// Semua bunyi lewat satu pembatas, supaya bunyi yang bertumpuk tidak pecah di pengeras suara HP.
let bus: AudioNode | null = null
function keluaran(): { ctx: AudioContext; out: AudioNode; t: number } | null {
  if (!audio || audio.state !== 'running') return null
  if (!bus) {
    const komp = audio.createDynamicsCompressor()
    komp.threshold.value = -8
    komp.knee.value = 4
    komp.ratio.value = 12
    komp.attack.value = 0.002
    komp.release.value = 0.1
    const g = audio.createGain()
    g.gain.value = 0.9
    komp.connect(g).connect(audio.destination)
    bus = komp
  }
  return { ctx: audio, out: bus, t: audio.currentTime + 0.005 }
}

let derau: AudioBuffer | null = null
function bufDerau(ctx: Ctx): AudioBuffer {
  if (derau && derau.sampleRate === ctx.sampleRate) return derau
  const b = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.6), ctx.sampleRate)
  const d = b.getChannelData(0)
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  derau = b
  return b
}

function parsial(ctx: Ctx, out: Keluar, frek: number, t: number, kuat: number, lama: number, serang = 0.003): void {
  const o = ctx.createOscillator()
  const g = ctx.createGain()
  o.frequency.setValueAtTime(frek, t)
  g.gain.setValueAtTime(0, t)
  g.gain.linearRampToValueAtTime(kuat, t + serang)
  g.gain.exponentialRampToValueAtTime(0.0001, t + lama)
  o.connect(g).connect(out)
  o.start(t)
  o.stop(t + lama + 0.05)
}

function desis(ctx: Ctx, out: Keluar, t: number, lama: number, kuat: number, dari: number, ke: number, q = 1.2, tipe: BiquadFilterType = 'bandpass'): void {
  const s = ctx.createBufferSource()
  s.buffer = bufDerau(ctx)
  const f = ctx.createBiquadFilter()
  f.type = tipe
  f.Q.value = q
  f.frequency.setValueAtTime(dari, t)
  f.frequency.exponentialRampToValueAtTime(ke, t + lama)
  const g = ctx.createGain()
  g.gain.setValueAtTime(0, t)
  g.gain.linearRampToValueAtTime(kuat, t + Math.min(0.04, lama * 0.4))
  g.gain.exponentialRampToValueAtTime(0.0001, t + lama)
  s.connect(f).connect(g).connect(out)
  s.start(t)
  s.stop(t + lama + 0.05)
}

// Tiga warna bunyi Jaminin: kayu marimba (meja kantin), detak jam (jam ambil), dan bel loket (pesanan siap).
// Marimba: nada dasar, parsial keempat yang khas bilah kayu, dan ketukan pemukul yang sangat pendek.
function kayu(ctx: Ctx, out: Keluar, frek: number, t: number, kuat = 0.2, lama = 0.45): void {
  const l = Math.min(lama, 260 / frek + 0.12)
  parsial(ctx, out, frek, t, kuat, l)
  parsial(ctx, out, frek * 3.93, t, kuat * 0.28, l * 0.3)
  parsial(ctx, out, frek * 9.2, t, kuat * 0.08, l * 0.12)
  desis(ctx, out, t, 0.012, kuat * 0.25, 3000, 2500, 0.8)
}

function detak(ctx: Ctx, out: Keluar, frek: number, t: number, kuat = 0.1): void {
  parsial(ctx, out, frek, t, kuat, 0.045, 0.001)
  parsial(ctx, out, frek * 2.57, t, kuat * 0.5, 0.03, 0.001)
  desis(ctx, out, t, 0.008, kuat * 0.6, 6000, 5000, 0.7, 'highpass')
}

// Parsial tak selaras seperti bel meja; dua nada dasar yang sedikit berbeda membuatnya berdengung.
function bel(ctx: Ctx, out: Keluar, frek: number, t: number, kuat = 0.14, lama = 1.4): void {
  parsial(ctx, out, frek, t, kuat, lama, 0.002)
  parsial(ctx, out, frek * 1.004, t, kuat * 0.6, lama, 0.002)
  parsial(ctx, out, frek * 2.76, t, kuat * 0.4, lama * 0.55, 0.002)
  parsial(ctx, out, frek * 5.4, t, kuat * 0.22, lama * 0.3, 0.002)
  parsial(ctx, out, frek * 8.93, t, kuat * 0.1, lama * 0.18, 0.002)
  desis(ctx, out, t, 0.01, kuat * 0.5, 7000, 6000, 0.7, 'highpass')
}

function gelembung(ctx: Ctx, out: Keluar, dari: number, ke: number, t: number, kuat = 0.08, lama = 0.09): void {
  const o = ctx.createOscillator()
  const g = ctx.createGain()
  o.frequency.setValueAtTime(dari, t)
  o.frequency.exponentialRampToValueAtTime(ke, t + lama * 0.6)
  g.gain.setValueAtTime(0, t)
  g.gain.linearRampToValueAtTime(kuat, t + 0.005)
  g.gain.exponentialRampToValueAtTime(0.0001, t + lama)
  o.connect(g).connect(out)
  o.start(t)
  o.stop(t + lama + 0.05)
}

// Dentum rendah pendek seperti stempel lunas di atas kertas.
function cap(ctx: Ctx, out: Keluar, t: number, kuat = 0.35): void {
  const o = ctx.createOscillator()
  const g = ctx.createGain()
  o.frequency.setValueAtTime(170, t)
  o.frequency.exponentialRampToValueAtTime(60, t + 0.12)
  g.gain.setValueAtTime(0, t)
  g.gain.linearRampToValueAtTime(kuat, t + 0.004)
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16)
  o.connect(g).connect(out)
  o.start(t)
  o.stop(t + 0.2)
  desis(ctx, out, t, 0.06, kuat * 0.35, 1200, 500, 0.9, 'lowpass')
}

// Tangga nada pentatonik untuk Tambah beruntun, jadi ketukan cepat terdengar seperti melodi, bukan bunyi yang sama.
const PENTA = [659.25, 783.99, 880, 1046.5, 1174.66, 1318.51, 1567.98]

type Resep = (ctx: Ctx, out: Keluar, t: number) => void
export const RESEP = {
  tambah: (naik: number): Resep => (ctx, out, t) => {
    const f = PENTA[Math.min(naik, PENTA.length - 1)]
    gelembung(ctx, out, f * 0.5, f * 1.02, t, 0.07, 0.07)
    kayu(ctx, out, f, t + 0.012, 0.2)
  },
  kurang: ((ctx, out, t) => {
    gelembung(ctx, out, 900, 420, t, 0.085, 0.08)
    kayu(ctx, out, 587.33, t + 0.01, 0.2, 0.3)
  }) as Resep,
  hapus: ((ctx, out, t) => {
    kayu(ctx, out, 659.25, t, 0.15, 0.25)
    kayu(ctx, out, 493.88, t + 0.08, 0.14, 0.3)
    desis(ctx, out, t, 0.2, 0.09, 2500, 500)
  }) as Resep,
  // Detak jam bergantian tinggi dan rendah, seperti tik-tok.
  pilih: (tik: boolean): Resep => (ctx, out, t) => detak(ctx, out, tik ? 2093 : 1661, t, 0.11),
  sakelar: (nyala: boolean): Resep => (ctx, out, t) => {
    detak(ctx, out, nyala ? 1500 : 2200, t, nyala ? 0.1 : 0.15)
    detak(ctx, out, nyala ? 2200 : 1500, t + 0.045, nyala ? 0.1 : 0.15)
    if (nyala) kayu(ctx, out, 1046.5, t + 0.05, 0.07, 0.25)
  },
  kirim: ((ctx, out, t) => {
    desis(ctx, out, t, 0.24, 0.16, 500, 3200, 1.4)
    kayu(ctx, out, 1046.5, t + 0.13, 0.13, 0.35)
  }) as Resep,
  berhasil: ((ctx, out, t) => {
    kayu(ctx, out, 1046.5, t, 0.17)
    kayu(ctx, out, 1318.51, t + 0.075, 0.17)
    kayu(ctx, out, 1567.98, t + 0.15, 0.17)
    kayu(ctx, out, 523.25, t + 0.23, 0.12, 0.6)
    bel(ctx, out, 2093, t + 0.23, 0.07, 1.1)
  }) as Resep,
  gagal: ((ctx, out, t) => {
    kayu(ctx, out, 392, t, 0.25, 0.2)
    kayu(ctx, out, 311.13, t + 0.13, 0.25, 0.28)
    desis(ctx, out, t, 0.08, 0.03, 400, 300, 0.8, 'lowpass')
  }) as Resep,
  siap: ((ctx, out, t) => {
    bel(ctx, out, 1760, t, 0.15, 1.3)
    bel(ctx, out, 1760, t + 0.3, 0.12, 1.5)
  }) as Resep,
  tandaiSiap: ((ctx, out, t) => bel(ctx, out, 1760, t, 0.15, 1.3)) as Resep,
  masak: ((ctx, out, t) => {
    detak(ctx, out, 1250, t, 0.12)
    detak(ctx, out, 1250, t + 0.07, 0.1)
    kayu(ctx, out, 783.99, t + 0.14, 0.14, 0.35)
  }) as Resep,
  serah: ((ctx, out, t) => {
    cap(ctx, out, t, 0.42)
    kayu(ctx, out, 1046.5, t + 0.05, 0.16, 0.4)
    kayu(ctx, out, 1567.98, t + 0.11, 0.14, 0.5)
  }) as Resep,
  batal: ((ctx, out, t) => {
    desis(ctx, out, t, 0.26, 0.16, 2600, 400)
    kayu(ctx, out, 523.25, t + 0.02, 0.18, 0.25)
    kayu(ctx, out, 392, t + 0.12, 0.18, 0.35)
  }) as Resep,
  kabar: ((ctx, out, t) => {
    kayu(ctx, out, 1318.51, t, 0.11, 0.3)
    kayu(ctx, out, 1760, t + 0.07, 0.09, 0.4)
  }) as Resep,
  // Seperti memutar kenop jam: empat detak yang makin cepat, lalu satu nada kayu.
  segar: ((ctx, out, t) => {
    ;[0, 0.05, 0.09, 0.12].forEach((d, i) => detak(ctx, out, 1800 + i * 120, t + d, 0.06))
    kayu(ctx, out, 1567.98, t + 0.2, 0.1, 0.45)
  }) as Resep,
  ambang: ((ctx, out, t) => detak(ctx, out, 2400, t, 0.06)) as Resep,
  // Detak halus tiap baris roda jam yang lewat garis tengah, seperti roda jam alarm iPhone.
  roda: ((ctx, out, t) => detak(ctx, out, 2800, t, 0.035)) as Resep,
  kodeBuka: ((ctx, out, t) => {
    desis(ctx, out, t, 0.26, 0.2, 400, 2600, 1.1)
    kayu(ctx, out, 1567.98, t + 0.16, 0.09, 0.4)
  }) as Resep,
  kodeTutup: ((ctx, out, t) => desis(ctx, out, t, 0.2, 0.3, 2600, 500, 1.1)) as Resep,
  tokoTutup: ((ctx, out, t) => {
    kayu(ctx, out, 783.99, t, 0.14)
    kayu(ctx, out, 523.25, t + 0.11, 0.14)
  }) as Resep,
  tokoBuka: ((ctx, out, t) => {
    kayu(ctx, out, 523.25, t, 0.14)
    kayu(ctx, out, 783.99, t + 0.11, 0.14)
  }) as Resep,
  // "Ja-mi-nin": tiga ketukan naik dengan oktaf bawah, nada terakhir disertai bel. Paling nyaring, karena kantin ramai.
  pesananBaru: ((ctx, out, t) => {
    for (const [f, d] of [
      [783.99, 0],
      [1046.5, 0.17],
      [1318.51, 0.34],
    ]) {
      kayu(ctx, out, f, t + d, 0.5, 0.5)
      kayu(ctx, out, f / 2, t + d, 0.24, 0.5)
    }
    bel(ctx, out, 2637, t + 0.34, 0.13, 1)
  }) as Resep,
}

// Memutar berkas earshot; selama berkasnya belum siap, suara buatan cadangan yang dipakai.
function putar(nama: NamaBerkas, cadangan: Resep, pola?: number[], laju = 1, kuat = 1): void {
  if (!nyala) return
  const k = keluaran()
  const b = termuat.get(nama)
  if (k && b) {
    const s = k.ctx.createBufferSource()
    s.buffer = b.buf
    s.playbackRate.value = laju
    if (kuat === 1) s.connect(k.out)
    else {
      const g = k.ctx.createGain()
      g.gain.value = kuat
      s.connect(g).connect(k.out)
    }
    s.start(k.t, b.mulai)
  } else if (k) cadangan(k.ctx, k.out, k.t)
  if (pola) getar(pola)
}

// Tambah beruntun naik setengah nada tiap ketukan (paling tinggi empat), supaya ketukan cepat terdengar seperti tangga
// nada, bukan bunyi yang sama berulang. Hitungan kembali ke awal setelah jeda 1,2 detik.
let naik = 0
let tambahTerakhir = 0
function tambah(): void {
  const kini = performance.now()
  naik = kini - tambahTerakhir < 1200 ? Math.min(naik + 1, 4) : 0
  tambahTerakhir = kini
  putar('tambah', RESEP.tambah(naik), [12], 2 ** (naik / 12))
}

// Detak roda jam dibatasi satu per 35 ms supaya roda yang diputar cepat tidak berdengung.
let rodaTerakhir = 0
function roda(): void {
  const kini = performance.now()
  if (kini - rodaTerakhir < 35) return
  rodaTerakhir = kini
  putar('roda', RESEP.roda, undefined, 1, 0.35)
}

// Haidar menilai bunyi terlalu ramai (8 Desember 2026), lalu meminta bunyi kembali dengan tema halus (13 Desember 2026):
// keranjang, chat, dan detak roda jam berbunyi lagi, ditambah sakelar dan layar kode ambil (usulan, perlu persetujuan).
// Pilihan, tab, pilih jam, dan tarik segarkan tetap senyap karena terlalu sering, hanya bergetar di Android.
const senyap = (pola?: number[]) => () => {
  if (nyala && pola) getar(pola)
}

export const bunyi = {
  tambah,
  kurang: () => putar('kurang', RESEP.kurang, [8]),
  hapus: () => putar('hapus', RESEP.hapus, [10, 40, 10]),
  pilih: senyap([6]),
  pilihJam: senyap([6]),
  sakelar: (on: boolean) => putar(on ? 'sakelar_nyala' : 'sakelar_mati', RESEP.sakelar(on), [8]),
  kirim: () => putar('kirim', RESEP.kirim, [12]),
  // Pesan masuk di chat atau jawaban Tanya Jaminin.
  terima: () => putar('terima', RESEP.kabar, [10, 40, 10]),
  berhasil: () => putar('berhasil', RESEP.berhasil, [15, 60, 25]),
  gagal: () => putar('gagal', RESEP.gagal, [40, 60, 40]),
  siap: () => putar('siap', RESEP.siap, [20, 70, 20, 70, 30]),
  kabar: () => putar('kabar', RESEP.kabar, [12, 50, 12]),
  batal: () => putar('batal', RESEP.batal, [30]),
  segar: senyap([10]),
  ambang: senyap([8]),
  roda,
  kodeBuka: () => putar('kode_buka', RESEP.kodeBuka),
  kodeTutup: () => putar('kode_tutup', RESEP.kodeTutup),
  // Penjual: mulai disiapkan, tandai siap (bunyi yang sama dengan pesanan siap di pembeli), serah terima, tutup dan buka.
  masak: () => putar('masak', RESEP.masak, [12]),
  tandaiSiap: () => putar('tandai_siap', RESEP.tandaiSiap, [20]),
  serah: () => putar('serah', RESEP.serah, [25]),
  tokoTutup: () => putar('toko_tutup', RESEP.tokoTutup, [15]),
  tokoBuka: () => putar('toko_buka', RESEP.tokoBuka, [15]),
}

// Dering pesanan baru di halaman penjual, diulang oleh OrderAlarm sampai penjual menekan Lihat.
// Denting kaca (pilihan Haidar 13 Desember 2026), diulang tiap 2,5 detik.
export function beep(): void {
  putar('pesanan_baru', RESEP.pesananBaru, [180, 80, 180])
}
