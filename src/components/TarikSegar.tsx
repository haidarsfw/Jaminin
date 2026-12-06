// Tarik ke bawah di puncak halaman tab untuk menyegarkan. Pita biru tua turun dari balik kepala halaman, jadi latarnya
// menyatu dengan kepala, dan logo jam Jaminin berputar: sendok (jarum menit) diputar mengikuti tarikan dan cincin
// piringnya terisi sampai ambang. Lepas setelah ambang: data demo dibaca ulang dan jarumnya berputar sebentar.
import { useEffect, useRef } from 'react'
import { demo } from '@/demo/store'
import { GERAK, KURVA_PEGAS } from '@/lib/gerak'
import { bunyi } from '@/lib/sound'

const AMBANG = 72
const TAHAN = 64
const TINGGI_PITA = 200
const KELILING = 2 * Math.PI * 19

// Tarikan jari makin berat makin jauh, seperti pantulan karet iOS.
const redam = (d: number) => 150 * (1 - Math.exp(-d / 240))

export function TarikSegar({ aktif, menyambung }: { aktif: boolean; menyambung: boolean }) {
  const pitaRef = useRef<HTMLDivElement>(null)
  const logoRef = useRef<HTMLDivElement>(null)
  const sendokRef = useRef<SVGGElement>(null)
  const cincinRef = useRef<SVGCircleElement>(null)

  useEffect(() => {
    if (!aktif) return
    const pita = pitaRef.current
    const logo = logoRef.current
    const sendok = sendokRef.current
    const cincin = cincinRef.current
    if (!pita || !logo || !sendok || !cincin) return
    const isi = () => document.getElementById('isi')
    // Sama dengan md di Tailwind: di layar lebar pitanya disembunyikan, jadi tarikan dibiarkan.
    const lebar = matchMedia('(min-width: 48rem)')

    let y0 = 0
    let x0 = 0
    let siap = false
    let menarik = false
    let segar = false
    let jarak = 0
    let lewat = false

    const gambar = (t: number) => {
      const p = Math.min(t / AMBANG, 1)
      const main = isi()
      if (main) main.style.transform = t > 0 ? `translateY(${t}px)` : ''
      // Pita menumpuk 2 px di atas isi: kalau tepinya jatuh di subpiksel yang sama, kanvas terang tampak sebagai garis.
      pita.style.transform = `translateY(${t > 0 ? t + 2 - TINGGI_PITA : -TINGGI_PITA}px)`
      logo.style.transform = `translateY(${t / 2 - 18}px) scale(${0.6 + p * 0.4})`
      logo.style.opacity = String(Math.min(t / 28, 1))
      sendok.style.transform = `rotate(${p * 300}deg)`
      cincin.style.strokeDashoffset = String(KELILING * (1 - p))
    }

    // Gerak dari posisi sekarang ke tujuan dengan pegas yang sama dengan menu bawah, lewat requestAnimationFrame
    // supaya isi halaman, pita, dan logo tetap seirama.
    const gerakKe = (dari: number, ke: number, lama: number, selesai?: () => void) => {
      const mulai = performance.now()
      const langkah = (kini: number) => {
        const k = Math.min((kini - mulai) / lama, 1)
        const titik = KURVA_PEGAS_TITIK(k)
        gambar(dari + (ke - dari) * titik)
        if (k < 1) requestAnimationFrame(langkah)
        else selesai?.()
      }
      requestAnimationFrame(langkah)
    }

    const bersih = () => {
      const main = isi()
      if (main) main.style.removeProperty('transform')
      logo.classList.remove('segar-putar')
      gambar(0)
    }

    const mulaiSentuh = (e: TouchEvent) => {
      siap =
        !segar &&
        e.touches.length === 1 &&
        window.scrollY <= 0 &&
        !lebar.matches &&
        !document.querySelector('dialog[open]')
      menarik = false
      if (!siap) return
      y0 = e.touches[0].clientY
      x0 = e.touches[0].clientX
    }

    const geser = (e: TouchEvent) => {
      if (!siap) return
      const d = e.touches[0].clientY - y0
      const dx = e.touches[0].clientX - x0
      if (!menarik) {
        if (Math.abs(d) < 8 && Math.abs(dx) < 8) return
        if (d <= 0 || Math.abs(dx) > d || window.scrollY > 0) {
          siap = false
          return
        }
        menarik = true
        lewat = false
        y0 = e.touches[0].clientY
      }
      e.preventDefault()
      jarak = redam(Math.max(0, e.touches[0].clientY - y0))
      if (!lewat && jarak >= AMBANG) {
        lewat = true
        if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(8)
      } else if (lewat && jarak < AMBANG) lewat = false
      gambar(jarak)
    }

    const lepas = () => {
      if (!menarik) {
        siap = false
        return
      }
      siap = menarik = false
      if (jarak < AMBANG) {
        gerakKe(jarak, 0, GERAK.sedang, bersih)
        return
      }
      segar = true
      gerakKe(jarak, TAHAN, GERAK.cepat)
      logo.classList.add('segar-putar')
      demo.tick()
      bunyi.segar()
      window.setTimeout(() => {
        gerakKe(TAHAN, 0, GERAK.sedang, () => {
          bersih()
          segar = false
        })
      }, 900)
    }

    window.addEventListener('touchstart', mulaiSentuh, { passive: true })
    window.addEventListener('touchmove', geser, { passive: false })
    window.addEventListener('touchend', lepas)
    window.addEventListener('touchcancel', lepas)
    return () => {
      window.removeEventListener('touchstart', mulaiSentuh)
      window.removeEventListener('touchmove', geser)
      window.removeEventListener('touchend', lepas)
      window.removeEventListener('touchcancel', lepas)
      bersih()
    }
  }, [aktif])

  if (!aktif) return null
  return (
    <div aria-hidden="true" className="pointer-events-none relative z-20 h-0 md:hidden">
      <div
        ref={pitaRef}
        style={{ height: TINGGI_PITA, transform: `translateY(-${TINGGI_PITA}px)` }}
        className={`absolute inset-x-0 top-0 bg-brand ${menyambung ? '' : 'rounded-b-[2rem]'}`}
      />
      <div ref={logoRef} style={{ opacity: 0 }} className="absolute top-0 left-1/2 -ml-[18px] size-9">
        <svg viewBox="0 0 56 56" className="size-9">
          <circle cx="28" cy="28" r="26" fill="var(--c-kuning)" />
          <circle
            ref={cincinRef}
            cx="28"
            cy="28"
            r="19"
            fill="none"
            stroke="var(--c-on-kuning)"
            strokeOpacity=".45"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeDasharray={KELILING}
            strokeDashoffset={KELILING}
            transform="rotate(-90 28 28)"
          />
          <path d="M28 30V15M24.5 9v6.5h7V9M28 9v6.5" fill="none" stroke="var(--c-on-kuning)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <g ref={sendokRef} className="segar-sendok">
            <path d="M28 30l8.5-7" stroke="var(--c-on-kuning)" strokeWidth="3" strokeLinecap="round" />
            <ellipse cx="39.2" cy="20.6" rx="3.2" ry="4.6" transform="rotate(50 39.2 20.6)" fill="var(--c-on-kuning)" />
          </g>
          <circle cx="28" cy="30" r="2.8" fill="var(--c-on-kuning)" />
        </svg>
      </div>
    </div>
  )
}

// Titik pegas yang sama dengan --kurva-pegas, untuk gerak yang digambar per frame.
function KURVA_PEGAS_TITIK(t: number) {
  return pegasDariKurva(t)
}

const pegasDariKurva = (() => {
  const titik = KURVA_PEGAS.slice('linear('.length, -1).split(',').map(Number)
  const n = titik.length - 1
  return (t: number) => {
    const x = Math.min(Math.max(t, 0), 1) * n
    const i = Math.min(Math.floor(x), n - 1)
    return titik[i] + (titik[i + 1] - titik[i]) * (x - i)
  }
})()
