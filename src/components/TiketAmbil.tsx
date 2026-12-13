// Tiket kode ambil: karcis lebar dengan pita jaminin di kiri, kode, jam ambil, nama, dan QR di potongan kanan
// (pilihan Haidar, 12 Desember). Tanggal ambil kecil di atas QR, menggantikan "hari ini" di samping jam (Haidar, 13 Desember). Dipakai di detail pesanan dan sebagai contoh di halaman Masuk. Mulai lebar 23rem
// isinya membesar mengikuti lebar tiket (satuan cqi), supaya tiket di iPad dan laptop tidak pendek dan tipis.
import { QRCodeSVG } from 'qrcode.react'
import type { Ref } from 'react'
import { LogoMark, Wordmark } from './Brand'

type Props = {
  judul: string
  kode: string
  nomor: string
  jam: string
  // Tanggal ambil pendek, misalnya "13 Des".
  tanggal: string
  nama: string
  qr: string
  qrRef?: Ref<HTMLDivElement>
  // QR sedang diperbesar: tempatnya di tiket tinggal garis putus-putus.
  lepas?: boolean
  petunjuk?: string
  onBuka?: () => void
  // Garis sorot di tepi pita, untuk tiket yang duduk di latar gelap.
  bertepi?: boolean
  testId?: string
  className?: string
}

export function TiketAmbil({ judul, kode, nomor, jam, tanggal, nama, qr, qrRef, lepas = false, petunjuk, onBuka, bertepi = false, testId, className = '' }: Props) {
  return (
    <div className={`@container tiket-bayang tiket-bayang-tebal ${className}`}>
      <div className="tiket tiket-tebal grid grid-cols-[auto_minmax(0,1fr)_var(--sobek)] rounded-3xl text-on-kuning [--sobek:6.25rem] min-[380px]:[--sobek:7rem] @[23rem]:[--sobek:30cqi]">
        {/* Tulisan tegak memakai cqw: cqi di writing-mode vertikal mengukur tinggi, bukan lebar tiket. */}
        <div className={`tiket-pita flex w-8 flex-col rounded-l-lg items-center justify-between py-3 @[23rem]:w-[8cqi] @[23rem]:py-[5cqi] ${bertepi ? 'tiket-pita-tepi' : ''}`}>
          <LogoMark size={16} />
          <Wordmark className="rotate-180 text-[0.8125rem] leading-none [writing-mode:vertical-rl] @[23rem]:text-[max(0.8125rem,3.3cqw)]" />
        </div>
        <div className="flex min-w-0 flex-col justify-center py-3.5 pr-3 pl-4 @[23rem]:py-[6.5cqi] @[23rem]:pr-[4cqi] @[23rem]:pl-[5cqi]">
          <p className="flex items-baseline justify-between gap-2 text-xs font-semibold text-on-kuning/75 @[23rem]:text-[max(0.75rem,3.3cqi)]">
            <span className="truncate">{judul}</span>
            <span className="tabular shrink-0">{nomor}</span>
          </p>
          <p data-testid={testId} className="tiket-tinta tabular mt-2 font-display text-[2.25rem] leading-none font-extrabold tracking-[0.1em] min-[380px]:text-[2.5rem] @[23rem]:mt-[2.5cqi] @[23rem]:text-[12cqi]">
            {kode}
          </p>
          {/* Di HP 320 px Atas nama turun ke baris baru, supaya nama tidak terpotong. */}
          <dl className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1.5 border-t border-dashed border-on-kuning/25 pt-2 @[23rem]:mt-[3.5cqi] @[23rem]:gap-x-[6cqi] @[23rem]:pt-[2.5cqi] @[23rem]:[&_dd]:text-[max(1rem,5cqi)] @[23rem]:[&_dt]:text-[max(0.75rem,3.3cqi)]">
            <div className="shrink-0">
              <dt className="text-xs font-semibold whitespace-nowrap text-on-kuning/70">Jam ambil</dt>
              <dd className="tabular font-extrabold whitespace-nowrap">
                {jam}
              </dd>
            </div>
            <div className="min-w-0">
              <dt className="text-xs font-semibold whitespace-nowrap text-on-kuning/70">Atas nama</dt>
              <dd className="truncate font-extrabold">{nama}</dd>
            </div>
          </dl>
        </div>
        <div className="tiket-potongan flex flex-col items-center justify-center gap-1 p-2.5 @[23rem]:gap-[1.5cqi] @[23rem]:p-[3cqi]">
          <p className="tabular text-[0.71875rem] leading-tight font-semibold text-on-kuning/70 @[23rem]:text-[max(0.71875rem,2.6cqi)]">{tanggal}</p>
          <div ref={qrRef} className={`rounded-lg p-1 @[23rem]:rounded-xl @[23rem]:p-1.5 ${lepas ? 'outline-2 -outline-offset-2 outline-on-kuning/30 outline-dashed' : 'tiket-qr bg-white'}`}>
            <QRCodeSVG value={qr} size={80} level="L" aria-label={`QR kode ambil ${kode}`} className={`size-16 min-[380px]:size-[4.5rem] @[23rem]:size-[19cqi] ${lepas ? 'invisible' : ''}`} />
          </div>
          {petunjuk && (
            <p aria-hidden="true" className="text-center text-[0.71875rem] leading-tight font-semibold text-on-kuning/70 @[23rem]:text-[max(0.71875rem,2.6cqi)]">
              {petunjuk}
            </p>
          )}
        </div>
        {onBuka && <button type="button" onClick={onBuka} aria-label="Perbesar kode ambil untuk ditunjukkan ke penjual" className="tiket-tombol absolute inset-0 z-[2] rounded-3xl" />}
      </div>
    </div>
  )
}
