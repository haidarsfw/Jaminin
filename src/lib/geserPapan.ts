// Perubahan susunan kartu (pesanan penjual pindah status, jam pilihan dan urutan di Beranda) dianimasikan dengan FLIP:
// posisi tiap elemen ber-data-vt dicatat, susunan diubah, lalu yang tetap ada bergeser dari tempat lama ke tempat
// barunya, yang baru memudar masuk, dan yang pergi ditiru lalu memudar keluar di tempat lamanya. Semuanya bergerak di
// halaman itu sendiri, jadi kaca menu bawah tetap memburamkan kartu yang lewat dan kepala biru tetap di atasnya. View
// transition tidak bisa begitu: kartunya digambar di atas semua bilah dan kaca kehilangan buramnya selama transisi.
import { flushSync } from 'react-dom'
import { GERAK, KELUAR, KURVA_PEGAS, PUDAR, kubik } from '@/lib/gerak'

type Catatan = { el: HTMLElement; r: DOMRect; leluhur: HTMLElement[]; tiruan?: HTMLElement }

const berjalan = new WeakMap<Element, Animation>()

// data-vt: nama unik elemen di halaman. data-vt-ganti: isinya berganti total (bukan sekadar pindah), jadi isi lama
// memudar keluar dan isi baru memudar masuk di tempat yang sama.
// naik: nama kartu yang diketuk, digambar di atas kartu lain selama bergeser (misalnya saat pindah kolom).
// saring: yang pergi memudar di tempat karena tersaring keluar, bukan meluncur ke samping seperti pindah tab.
export function geserPapan(ubah: () => void, { naik, saring }: { naik?: string; saring?: boolean } = {}) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    ubah()
    return
  }
  const lama = new Map<string, Catatan>()
  for (const el of tampil()) {
    // Posisi yang tampak, termasuk geseran yang belum selesai, supaya ketukan beruntun tetap bersambung.
    const tiruan = el.hasAttribute('data-vt-ganti') ? tiru(el) : undefined
    lama.set(el.dataset.vt!, { el, r: el.getBoundingClientRect(), leluhur: leluhurDari(el), tiruan })
  }
  for (const { el } of lama.values()) berjalan.get(el)?.cancel()
  flushSync(ubah)

  const ada = new Set<string>()
  for (const el of tampil()) {
    const nama = el.dataset.vt!
    ada.add(nama)
    const dulu = lama.get(nama)
    if (!dulu) {
      masuk(el)
      continue
    }
    if (dulu.tiruan) {
      keluar(dulu.tiruan, dulu, 'ganti')
      masuk(el)
      continue
    }
    const r = el.getBoundingClientRect()
    const dx = dulu.r.left - r.left
    const dy = dulu.r.top - r.top
    if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) continue
    const a = el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], { duration: GERAK.sedang, easing: KURVA_PEGAS })
    berjalan.set(el, a)
    if (nama === naik) angkat(el, a)
  }
  for (const [nama, dulu] of lama) {
    if (!ada.has(nama) && (!dulu.el.isConnected || !dulu.el.getClientRects().length)) keluar(tiru(dulu.el), dulu, saring ? 'saring' : 'geser')
  }
}

// Yang baru muncul setelah yang pergi hampir habis (60 ms), jadi teks lama dan baru tidak pernah tampak bertumpuk.
// Hanya yang benar-benar tampil. Kolom papan penjual yang tidak dipilih di HP tetap dirender tapi tersembunyi, dan kartu
// yang pindah ke sana harus dianggap pergi, bukan bergeser ke kotak berukuran nol.
function tampil() {
  return [...document.querySelectorAll<HTMLElement>('[data-vt]')].filter((el) => el.getClientRects().length > 0)
}

function masuk(el: HTMLElement) {
  const a = el.animate([{ opacity: 0, transform: 'translateY(0.375rem)' }, { opacity: 1, transform: 'none' }], {
    duration: GERAK.cepat,
    delay: GERAK.kilat / 2,
    easing: kubik(PUDAR),
    fill: 'backwards',
  })
  berjalan.set(el, a)
}

// Tiruan diam yang tidak bisa difokus atau dibaca pembaca layar, tanpa id dan nama ganda.
function tiru(el: HTMLElement) {
  const t = el.cloneNode(true) as HTMLElement
  for (const x of [t, ...t.querySelectorAll<HTMLElement>('[id], [data-vt]')]) {
    x.removeAttribute('id')
    x.removeAttribute('data-vt')
  }
  t.setAttribute('aria-hidden', 'true')
  t.inert = true
  return t
}

function leluhurDari(el: HTMLElement) {
  const daftar: HTMLElement[] = []
  for (let x = el.parentElement; x && x !== document.body; x = x.parentElement) daftar.push(x)
  return daftar
}

// Tiruan ditaruh sebagai anak pertama leluhur terdekat yang masih ada (induk langsungnya sering ikut terhapus, misalnya
// li kartu), jadi gaya turunan, container query, dan urutan lapisannya tetap sama, dan aturan jarak antaranak (yang
// melihat anak terakhir) tidak berubah. Letaknya diukur lalu digeser tepat ke posisi lama.
const KELUAR_JENIS = {
  // Pindah tab: meluncur ke arah tab tujuannya.
  geser: { ke: 'translateX(2.5rem) scale(0.97)', duration: GERAK.cepat, easing: kubik(KELUAR) },
  // Tersaring: memudar di tempat, cepat di awal, sementara kartu lain naik mengisi tempatnya.
  saring: { ke: 'scale(0.96)', duration: GERAK.kilat, easing: kubik(PUDAR) },
  // Berganti isi: hampir habis dalam 60 ms pertama seperti halaman lama saat pindah halaman.
  ganti: { ke: 'scale(0.98)', duration: GERAK.kilat, easing: kubik(PUDAR) },
}

function keluar(t: HTMLElement, { r, leluhur }: Catatan, jenis: keyof typeof KELUAR_JENIS) {
  // Leluhur yang masih tampak: kolom yang baru disembunyikan (ganti status di HP) tidak bisa menampung tiruan.
  const wadah = leluhur.find((x) => x.isConnected && x.getClientRects().length > 0) ?? document.body
  Object.assign(t.style, { position: 'absolute', top: '0px', left: '0px', width: `${r.width}px`, height: `${r.height}px`, margin: '0', pointerEvents: 'none', boxSizing: 'border-box' })
  wadah.prepend(t)
  const k = t.getBoundingClientRect()
  t.style.top = `${r.top - k.top}px`
  t.style.left = `${r.left - k.left}px`
  const { ke, ...waktu } = KELUAR_JENIS[jenis]
  const a = t.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: ke }], { ...waktu, fill: 'forwards' })
  a.finished.catch(() => {}).finally(() => t.remove())
}

function angkat(el: HTMLElement, a: Animation) {
  const semula = { zIndex: el.style.zIndex, position: el.style.position }
  el.style.zIndex = '1'
  if (getComputedStyle(el).position === 'static') el.style.position = 'relative'
  a.finished.catch(() => {}).finally(() => Object.assign(el.style, semula))
}

export const namaPapan = (awalan: string, id: string | number) => `${awalan}-${id}`
