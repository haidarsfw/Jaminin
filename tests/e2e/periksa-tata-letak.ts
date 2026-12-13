import type { Page } from '@playwright/test'

// Pemeriksa tata letak di dalam browser. Mencari teks yang terpotong, keluar dari kartunya, terlalu mepet tepi
// kartu, saling tumpang tindih, terlipat satu kata per baris, huruf yang terlalu kecil, dan target sentuh di bawah
// 24 px (WCAG 2.2 AA).
export type Temuan = { jenis: string; teks: string; detail: string }

export async function periksaTataLetak(page: Page): Promise<Temuan[]> {
  return page.evaluate(() => {
    const out: { jenis: string; teks: string; detail: string }[] = []
    // checkVisibility juga menyaring isi <details> yang tertutup, yang tetap punya ukuran walau tidak tampil.
    const vis = (el: Element) => {
      const r = el.getBoundingClientRect()
      return r.width > 0 && r.height > 0 && el.checkVisibility({ contentVisibilityAuto: true, visibilityProperty: true, opacityProperty: true })
    }
    const label = (el: Element) => (el.textContent ?? '').trim().replace(/\s+/g, ' ').slice(0, 40)
    const inFloating = (el: Element) => {
      for (let n: Element | null = el; n; n = n.parentElement) {
        const p = getComputedStyle(n).position
        if (p === 'fixed' || p === 'sticky') return true
      }
      return false
    }
    // Elemen yang langsung memuat teks, tanpa yang tersembunyi untuk pembaca layar saja.
    const texts: Element[] = []
    // Teks khusus pembaca layar dikenali dari gayanya juga, karena kelas bersyarat (max-[22.5rem]:sr-only) tidak bernama sr-only.
    const srOnly = (el: Element) => {
      for (let n: Element | null = el; n; n = n.parentElement) {
        const s = getComputedStyle(n)
        if (s.position === 'absolute' && s.overflow === 'hidden' && parseFloat(s.width) <= 1 && parseFloat(s.height) <= 1) return true
      }
      return false
    }
    document.querySelectorAll('body *').forEach((el) => {
      if (el.closest('.sr-only, [aria-hidden="true"] .sr-only, svg, dialog:not([open])')) return
      if (el.classList.contains('sr-only') || srOnly(el)) return
      const own = [...el.childNodes].some((n) => n.nodeType === 3 && (n.textContent ?? '').trim().length > 0)
      if (own && vis(el)) texts.push(el)
    })
    // Kotak terdekat yang tampak sebagai kartu atau tombol: punya latar atau garis, dan sudut membulat.
    const boxOf = (el: Element): Element | null => {
      for (let n = el.parentElement; n && n !== document.body; n = n.parentElement) {
        const s = getComputedStyle(n)
        const bg = s.backgroundColor !== 'rgba(0, 0, 0, 0)' && s.backgroundColor !== 'transparent'
        const radius = parseFloat(s.borderTopLeftRadius)
        if ((bg || parseFloat(s.borderTopWidth) > 0) && radius >= 8 && n.tagName !== 'HTML') return n
      }
      return null
    }
    // Wadah bergulir (deret jam, karusel, isi lembar bawah): isi di luar bidang tampaknya memang digeser, bukan bocor.
    const scroller = (el: Element, stop: Element | null) => {
      for (let n = el.parentElement; n && n !== stop?.parentElement; n = n.parentElement) {
        const s = getComputedStyle(n)
        if (['auto', 'scroll'].includes(s.overflowX) || ['auto', 'scroll'].includes(s.overflowY)) return n
      }
      return null
    }
    // Rentang teks yang terlihat: teks yang sengaja dipotong diukur sebatas kotaknya sendiri.
    // Hanya simpul teks langsung milik elemen, supaya teks khusus pembaca layar (sr-only) di dalamnya tidak ikut terukur.
    const textRect = (el: Element, clamped: boolean) => {
      let t = new DOMRect()
      let first = true
      for (const n of el.childNodes) {
        if (n.nodeType !== 3 || !(n.textContent ?? '').trim()) continue
        const range = document.createRange()
        range.selectNodeContents(n)
        const r = range.getBoundingClientRect()
        if (first) t = r
        else t = new DOMRect(Math.min(t.left, r.left), Math.min(t.top, r.top), Math.max(t.right, r.right) - Math.min(t.left, r.left), Math.max(t.bottom, r.bottom) - Math.min(t.top, r.top))
        first = false
      }
      if (!clamped) return t
      const r = el.getBoundingClientRect()
      return new DOMRect(Math.max(t.left, r.left), Math.max(t.top, r.top), Math.min(t.right, r.right) - Math.max(t.left, r.left), Math.min(t.bottom, r.bottom) - Math.max(t.top, r.top))
    }
    const isClamped = (el: Element) => {
      const s = getComputedStyle(el)
      return s.textOverflow === 'ellipsis' || s.webkitLineClamp !== 'none'
    }
    const modal = document.querySelector('dialog[open]')
    for (const el of texts) {
      if (modal && !modal.contains(el)) continue
      const s = getComputedStyle(el)
      const size = parseFloat(s.fontSize)
      if (size < 11.5) out.push({ jenis: 'huruf kecil', teks: label(el), detail: `${size}px` })
      // Teks tiga kata atau lebih yang terlipat satu kata per baris: kolomnya terlalu sempit untuk isinya.
      const own = [...el.childNodes].filter((n) => n.nodeType === 3)
      const words = own.map((n) => n.textContent ?? '').join(' ').trim().split(/\s+/).filter(Boolean).length
      if (words >= 3) {
        const tops: number[] = []
        for (const n of own) {
          const range = document.createRange()
          range.selectNodeContents(n)
          for (const rc of range.getClientRects()) if (rc.width > 0) tops.push(rc.top)
        }
        const lines = tops.sort((x, y) => x - y).filter((t, i, all) => i === 0 || t - all[i - 1] > 3).length
        if (lines >= 3 && lines >= words) out.push({ jenis: 'terlipat per kata', teks: label(el), detail: `${words} kata dalam ${lines} baris` })
      }
      const clamped = isClamped(el)
      if (!clamped && (el.scrollWidth > el.clientWidth + 1) && ['hidden', 'clip'].includes(s.overflowX)) out.push({ jenis: 'terpotong', teks: label(el), detail: `${el.scrollWidth}>${el.clientWidth}` })
      if (clamped && el.scrollWidth > el.clientWidth + 1) out.push({ jenis: 'elipsis', teks: label(el), detail: 'teks dipotong dengan ...' })
      const box = boxOf(el)
      if (!box || scroller(el, box)) continue
      const r = el.getBoundingClientRect()
      const tr = textRect(el, clamped)
      const b = box.getBoundingClientRect()
      const bs = getComputedStyle(box)
      const pill = parseFloat(bs.borderTopLeftRadius) >= b.height / 2 - 1
      if (tr.left < b.left - 1 || tr.right > b.right + 1 || tr.top < b.top - 1 || tr.bottom > b.bottom + 1)
        out.push({ jenis: 'keluar kotak', teks: label(el), detail: `teks ${Math.round(tr.left)}-${Math.round(tr.right)} kotak ${Math.round(b.left)}-${Math.round(b.right)}` })
      const min = pill ? 8 : parseFloat(bs.borderTopLeftRadius) >= 20 ? 12 : 8
      const gapL = tr.left - b.left
      const gapR = b.right - tr.right
      // Lencana jumlah (bulatan kecil berisi angka, seperti di tab iOS) memang padat, jadi tidak ikut aturan jarak tepi tombol.
      const lencana = b.height <= 22 && /^\d{1,3}$/.test((el.textContent ?? '').trim())
      if (!lencana && r.width > 0 && (gapL < min - 0.5 || gapR < min - 0.5) && tr.width < b.width)
        out.push({ jenis: 'mepet tepi', teks: label(el), detail: `kiri ${Math.round(gapL)} kanan ${Math.round(gapR)} (min ${min})` })
    }
    // Teks yang saling menimpa, di luar elemen melayang yang memang menutupi isi saat digulir.
    const flat = texts.filter((el) => !inFloating(el) && (!modal || modal.contains(el))).map((el) => ({ el, r: textRect(el, isClamped(el)) }))
    for (let i = 0; i < flat.length; i++)
      for (let j = i + 1; j < flat.length; j++) {
        const a = flat[i], c = flat[j]
        if (a.el.contains(c.el) || c.el.contains(a.el)) continue
        const w = Math.min(a.r.right, c.r.right) - Math.max(a.r.left, c.r.left)
        const h = Math.min(a.r.bottom, c.r.bottom) - Math.max(a.r.top, c.r.top)
        if (w > 2 && h > 2) out.push({ jenis: 'tumpang tindih', teks: `${label(a.el)} / ${label(c.el)}`, detail: `${Math.round(w)}x${Math.round(h)}` })
      }
    // Teks yang mepet ke tombol di sebelahnya (bukan teks di dalam tombol itu): minimal 8 px ke samping dan 6 px ke atas
    // atau bawah, supaya teks tidak terbaca sebagai bagian tombol dan jari tidak mengenai yang salah.
    const tombol = [...document.querySelectorAll('button, a[href], [role=switch], [role=button], select, input:not([type=hidden]):not([type=radio]):not([type=checkbox]), textarea')].filter((el) => {
      if (!vis(el) || el.closest('.sr-only') || (modal && !modal.contains(el))) return false
      if (el.getAttribute('role') === 'switch') return true
      const st = getComputedStyle(el)
      const bg = st.backgroundColor !== 'rgba(0, 0, 0, 0)' && st.backgroundColor !== 'transparent'
      return bg || parseFloat(st.borderTopWidth) > 0
    })
    const kendali = 'button, a[href], [role=switch], [role=button], [role=tab], [role=radio], label, select, input, textarea'
    for (const t of flat) {
      if (t.el.closest(kendali) || t.r.width === 0) continue
      for (const k of tombol) {
        if (k.contains(t.el) || t.el.contains(k) || inFloating(k)) continue
        const kr = k.getBoundingClientRect()
        const tumpangV = Math.min(t.r.bottom, kr.bottom) - Math.max(t.r.top, kr.top)
        const tumpangH = Math.min(t.r.right, kr.right) - Math.max(t.r.left, kr.left)
        const jarakH = Math.max(kr.left - t.r.right, t.r.left - kr.right)
        const jarakV = Math.max(kr.top - t.r.bottom, t.r.top - kr.bottom)
        if (tumpangV > 4 && jarakH > -2 && jarakH < 8) out.push({ jenis: 'mepet tombol', teks: `${label(t.el)} / ${label(k) || k.getAttribute('aria-label') || k.tagName}`, detail: `samping ${Math.round(jarakH)} px` })
        else if (tumpangH > 4 && jarakV > -2 && jarakV < 6) out.push({ jenis: 'mepet tombol', teks: `${label(t.el)} / ${label(k) || k.getAttribute('aria-label') || k.tagName}`, detail: `atas-bawah ${Math.round(jarakV)} px` })
      }
    }
    // Deret geser yang isinya terpotong di tepi dalam (tepi lembar atau kartu, bukan tepi layar) terlihat seperti rusak,
    // misalnya chip balasan cepat di lembar chat laptop (foto Haidar, 13 Desember).
    const lebarLayar = document.documentElement.clientWidth
    document.querySelectorAll('body *').forEach((el) => {
      if (!vis(el) || (modal && !modal.contains(el))) return
      const s = getComputedStyle(el)
      if (!['auto', 'scroll'].includes(s.overflowX) || el.scrollWidth <= el.clientWidth + 1) return
      // Deret bertepi pudar (.geser-baris) memang dirancang menggeser; tepinya memudar sebagai tanda ada lanjutan.
      if (el.classList.contains('geser-baris')) return
      const r = el.getBoundingClientRect()
      const dalamLembar = !!el.closest('dialog')
      if (dalamLembar || (r.left > 1 && r.right < lebarLayar - 1))
        out.push({ jenis: 'deret terpotong', teks: label(el).slice(0, 30) || el.tagName, detail: `isi ${el.scrollWidth} > bidang ${el.clientWidth}` })
    })
    // Simetri: bidang lebar di dalam isi halaman yang menempel ke satu tepi layar harus menempel juga ke tepi lainnya.
    const lebar = document.documentElement.clientWidth
    document.querySelectorAll('main *').forEach((el) => {
      if (!vis(el) || inFloating(el)) return
      // Isi deret geser (karusel, deret jam) memang menjorok keluar layar.
      for (let n = el.parentElement; n; n = n.parentElement) if (['auto', 'scroll'].includes(getComputedStyle(n).overflowX)) return
      const r = el.getBoundingClientRect()
      if (r.width < lebar * 0.5) return
      const kiri = Math.round(r.left), kanan = Math.round(lebar - r.right)
      if ((kiri <= 0) !== (kanan <= 0) && Math.abs(kiri - kanan) > 2)
        out.push({ jenis: 'tidak simetris', teks: label(el).slice(0, 30) || el.tagName, detail: `kiri ${kiri} kanan ${kanan}` })
    })
    // Target sentuh.
    document.querySelectorAll('a[href], button, input:not([type=hidden]), select, textarea, [role=button], [role=tab], [role=radio], [role=switch]').forEach((el) => {
      if (!vis(el) || el.closest('.sr-only')) return
      const r = el.getBoundingClientRect()
      // Masukan tersembunyi di dalam label (sakelar, pilihan) memakai ukuran labelnya.
      let target: { width: number; height: number } = el.tagName === 'INPUT' && el.closest('label') ? el.closest('label')!.getBoundingClientRect() : r
      // Sakelar kaca glisse memperluas area ketuknya dengan ::before yang melewati tepi tombol.
      const luar = getComputedStyle(el, '::before')
      if (luar.content !== 'none' && luar.position === 'absolute') {
        const px = (v: string) => Math.min(0, parseFloat(v) || 0)
        target = { width: Math.max(r.width, r.width - px(luar.left) - px(luar.right)), height: Math.max(r.height, r.height - px(luar.top) - px(luar.bottom)) }
      }
      // Tautan yang direntangkan lewat ::after selebar kartu (kartu Riwayat): area ketuknya seluruh kartu.
      const rentang = getComputedStyle(el, '::after')
      if (rentang.content !== 'none' && rentang.position === 'absolute' && el.parentElement) {
        let induk: Element | null = el.parentElement
        while (induk && getComputedStyle(induk).position === 'static') induk = induk.parentElement
        if (induk) {
          const ri = induk.getBoundingClientRect()
          target = { width: Math.max(target.width, ri.width), height: Math.max(target.height, ri.height) }
        }
      }
      // 44 px seperti Apple HIG dan WCAG 2.2 AAA. Tautan di dalam kalimat dikecualikan, sesuai WCAG.
      if (el.tagName === 'A' && el.closest('p') && !el.closest('p')!.isSameNode(el)) return
      if (target.width < 44 || target.height < 44) out.push({ jenis: 'target kecil', teks: label(el) || el.getAttribute('aria-label') || (el.getAttribute('aria-labelledby') ? label(document.getElementById(el.getAttribute('aria-labelledby')!)!) : '') || el.tagName, detail: `${Math.round(target.width)}x${Math.round(target.height)}` })
    })
    return out
  })
}

// Di dasar halaman, isi terakhir tidak boleh tertutup bilah yang melayang (menu bawah, keranjang, tombol bayar).
export async function periksaDasar(page: Page): Promise<Temuan[]> {
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
  await page.waitForTimeout(250)
  return page.evaluate(() => {
    const out: { jenis: string; teks: string; detail: string }[] = []
    if (document.querySelector('dialog[open]')) return out
    const floats = [...document.querySelectorAll('body *')].filter((el) => {
      const s = getComputedStyle(el)
      const r = el.getBoundingClientRect()
      return (s.position === 'fixed' || s.position === 'sticky') && r.height > 0 && r.top > window.innerHeight / 2 && el.children.length > 0 && s.pointerEvents !== 'none'
    })
    const main = document.querySelector('main')
    if (!main) return out
    const items = [...main.querySelectorAll('a, button, p, li, h2, h3, dd, dt, label')].filter((el) => {
      const s = getComputedStyle(el)
      for (let n: Element | null = el; n; n = n.parentElement) if (['fixed', 'sticky'].includes(getComputedStyle(n).position)) return false
      return el.getBoundingClientRect().height > 0 && s.visibility !== 'hidden'
    })
    const last = items.sort((a, b) => b.getBoundingClientRect().bottom - a.getBoundingClientRect().bottom)[0]
    if (!last) return out
    const lr = last.getBoundingClientRect()
    for (const f of floats) {
      const fr = f.getBoundingClientRect()
      const overlapX = Math.min(lr.right, fr.right) - Math.max(lr.left, fr.left)
      if (overlapX > 0 && lr.bottom > fr.top + 1)
        out.push({ jenis: 'tertutup bilah', teks: (last.textContent ?? '').trim().slice(0, 40), detail: `bawah isi ${Math.round(lr.bottom)} > atas bilah ${Math.round(fr.top)}` })
    }
    return out
  })
}
