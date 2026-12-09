import { useEffect, useRef, useState } from 'react'
import type QrScanner from 'qr-scanner'
import { Icon } from '@/components/icons'
import { Button, Notice } from '@/components/ui'

// Pemindai QR kode ambil (I3). Pustaka qr-scanner (MIT) dimuat saat pemindai dibuka, memakai BarcodeDetector bawaan
// kalau ada dan pemindai di Web Worker kalau tidak (Safari). Kalau kamera ditolak atau tidak ada, foto QR tetap bisa
// dipilih dari galeri.
export function PemindaiQr({ onHasil, onKetik }: { onHasil: (text: string) => void; onKetik: () => void }) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const selesai = useRef(false)
  const hasilRef = useRef(onHasil)
  const [kamera, setKamera] = useState<'memuat' | 'jalan' | 'gagal'>('memuat')
  const [galat, setGalat] = useState<string | null>(null)

  useEffect(() => {
    hasilRef.current = onHasil
  })

  useEffect(() => {
    let scanner: QrScanner | null = null
    let batal = false
    void import('qr-scanner')
      .then(async ({ default: Qr }) => {
        if (batal || !videoRef.current) return
        if (!(await Qr.hasCamera())) throw new Error('tanpa kamera')
        scanner = new Qr(
          videoRef.current,
          (r) => {
            if (selesai.current) return
            selesai.current = true
            scanner?.stop()
            hasilRef.current(r.data)
          },
          { returnDetailedScanResult: true, preferredCamera: 'environment', maxScansPerSecond: 10, onDecodeError: () => {} },
        )
        if (batal) return
        await scanner.start()
        if (!batal) setKamera('jalan')
      })
      .catch(() => {
        if (!batal) setKamera('gagal')
      })
    return () => {
      batal = true
      scanner?.destroy()
    }
  }, [])

  async function dariFoto(file: File) {
    setGalat(null)
    try {
      const { default: Qr } = await import('qr-scanner')
      const r = await Qr.scanImage(file, { returnDetailedScanResult: true, alsoTryWithoutScanRegion: true })
      selesai.current = true
      hasilRef.current(r.data)
    } catch {
      setGalat('QR tidak terbaca di foto itu. Coba foto yang lebih dekat dan tidak buram.')
    }
  }

  return (
    <div className="space-y-4">
      <div className="relative mx-auto aspect-square w-full max-w-80 overflow-hidden rounded-3xl bg-[#11161d]">
        <video ref={videoRef} muted playsInline aria-label="Tampilan kamera" className={`size-full object-cover ${kamera === 'jalan' ? '' : 'invisible'}`} />
        {kamera === 'jalan' && (
          // Bingkai bidik di tengah, seukuran area yang dipindai pustaka (dua pertiga sisi terpendek).
          <span aria-hidden="true" className="pointer-events-none absolute inset-[16.6%] rounded-2xl border-2 border-white/85 shadow-[0_0_0_100vmax_rgb(0_0_0/0.35)]" />
        )}
        {kamera !== 'jalan' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center text-white">
            <Icon name="qr" size={40} />
            <p className="text-sm text-pretty">{kamera === 'memuat' ? 'Membuka kamera…' : 'Kamera tidak bisa dibuka. Izinkan kamera untuk Jaminin di pengaturan browser, atau pilih foto QR.'}</p>
          </div>
        )}
      </div>
      {kamera === 'jalan' && <p className="text-center text-sm text-muted">Arahkan kamera ke QR di HP pembeli.</p>}
      {galat && <Notice tone="error">{galat}</Notice>}
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        className="sr-only"
        tabIndex={-1}
        aria-label="Foto QR"
        onChange={(e) => {
          const file = e.target.files?.[0]
          e.target.value = ''
          if (file) void dariFoto(file)
        }}
      />
      <div className="baris-tombol">
        <Button large onClick={onKetik}>
          Ketik kode
        </Button>
        <Button large onClick={() => fileRef.current?.click()}>
          Pilih foto QR
        </Button>
      </div>
    </div>
  )
}
