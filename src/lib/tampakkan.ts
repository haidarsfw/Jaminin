// Selebar tepi pudar .geser-baris (2,5rem), ditambah sedikit ruang.
const TEPI = 48

// Menggeser deret mendatar seperlunya supaya tombol terpilih tampak utuh, tidak terpotong atau tertutup tepi pudar.
// Deretnya harus relative, karena posisi tombol diukur dari offsetLeft.
export function tampakkan(deret: HTMLElement | null, pilihan: string, halus = true) {
  const el = deret?.querySelector<HTMLElement>(pilihan)
  if (!deret || !el) return
  const kiri = el.offsetLeft - TEPI
  const kanan = el.offsetLeft + el.offsetWidth + TEPI - deret.clientWidth
  const keKanan = kanan > deret.scrollLeft
  let tujuan = kiri < deret.scrollLeft ? kiri : keKanan ? kanan : null
  if (tujuan === null) return
  // Deret berjepret (chip jam Beranda) menarik gulir terprogram ke titik jepret terdekat, yang bisa memotong tombolnya
  // lagi. Jadi tujuannya dibulatkan ke titik jepret yang masih menampakkan tombol utuh.
  const gaya = getComputedStyle(deret)
  if (gaya.scrollSnapType !== 'none') {
    const tepi = parseFloat(gaya.scrollPaddingLeft) || 0
    const titik = [...deret.children].map((c) => (c as HTMLElement).offsetLeft - tepi)
    const batas = tujuan
    tujuan = keKanan ? (titik.find((t) => t >= batas) ?? deret.scrollWidth) : (titik.findLast((t) => t <= batas) ?? 0)
  }
  const gerak = halus && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  deret.scrollTo({ left: Math.min(Math.max(0, tujuan), deret.scrollWidth - deret.clientWidth), behavior: gerak ? 'smooth' : 'instant' })
}
