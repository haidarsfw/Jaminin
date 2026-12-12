import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { CHAT_LIMIT, chatBelumDibaca, chatTerbuka } from '@/demo/engine'
import { demo } from '@/demo/store'
import { clockFromMs } from '@/demo/time'
import type { Order, PihakChat } from '@/demo/types'
import { errorMessage } from '@/lib/errors'
import { bunyi } from '@/lib/sound'
import { Icon } from './icons'
import { CatatanSistem, Gelembung, Inisial, KotakKetik } from './Obrolan'
import { Button, Dialog, FoodPhoto } from './ui'

// Balasan cepat yang disetujui Haidar (keputusan kecil nomor 18).
const BALASAN: Record<PihakChat, string[]> = {
  pembeli: ['Saya sudah di depan tenant', 'Saya terlambat 5 menit', 'Tolong tanpa sambal', 'Terima kasih'],
  penjual: ['Pesanan siap, silakan ambil', 'Mohon tunggu sebentar', 'Ada menu yang habis', 'Terima kasih'],
}

// Pesan beruntun dari pengirim yang sama dalam 3 menit digabung menjadi satu kelompok gelembung.
const JEDA_KELOMPOK = 3 * 60_000

// Chat simulasi satu pesanan (I7, I11). Tanpa server, pesan hanya sampai ke akun lawan bicara di perangkat yang sama.
// Draf tampilan (butir 105, 13 Desember): satu layar penuh di HP dan jendela setinggi tetap di iPad dan laptop, gelembung
// berkelompok dengan jam dan tanda Dibaca, keadaan kosong yang mengajak menulis, dan kotak ketik berbentuk pil.
export function ChatPesanan({ order: o, sebagai, lawan, foto, subjudul, onClose }: { order: Order; sebagai: PihakChat; lawan: string; foto?: string; subjudul: string; onClose: () => void }) {
  const [teks, setTeks] = useState('')
  const [error, setError] = useState<string | null>(null)
  const gulir = useRef<HTMLDivElement>(null)
  const idTeks = useId()
  const pesan = o.chat ?? []
  const terbuka = chatTerbuka(o)
  const belum = chatBelumDibaca(o, sebagai)
  const pihakLawan: PihakChat = sebagai === 'pembeli' ? 'penjual' : 'pembeli'
  const dibacaLawan = o.chatRead?.[pihakLawan] ?? 0
  // Pesan yang sudah ada saat chat dibuka tampil diam; hanya pesan baru yang masuk dengan gerak.
  const [awal] = useState(pesan.length)

  useEffect(() => {
    if (belum > 0) demo.readChat(o.id, sebagai)
  }, [belum, o.id, sebagai])

  // Pesan terbaru selalu terlihat: langsung di bawah saat dibuka, bergulir halus saat ada pesan baru.
  const jumlahLalu = useRef(-1)
  useLayoutEffect(() => {
    const el = gulir.current
    if (!el) return
    const halus = jumlahLalu.current >= 0 && !matchMedia('(prefers-reduced-motion: reduce)').matches
    el.scrollTo({ top: el.scrollHeight, behavior: halus ? 'smooth' : 'instant' })
    jumlahLalu.current = pesan.length
  }, [pesan.length])

  function kirim(isi: string) {
    setError(null)
    try {
      demo.sendChat(o.id, sebagai, isi)
      bunyi.kirim()
      setTeks('')
    } catch (e) {
      setError(errorMessage(e))
    }
  }

  const avatar = foto ? <FoodPhoto src={foto} kecil className="size-10 rounded-full!" /> : <Inisial nama={lawan} />

  return (
    <Dialog open onClose={onClose} title={`Chat ${lawan}`} subtitle={subjudul} ikon={avatar} full>
      <div ref={gulir} className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain bg-canvas px-4 py-4 sm:px-5">
        <CatatanSistem>Chat simulasi: pesan hanya sampai ke akun {sebagai === 'pembeli' ? 'Penjual' : 'Pembeli'} di perangkat ini.</CatatanSistem>
        {pesan.length === 0 ? (
          <div className="my-auto flex flex-col items-center gap-3 px-4 pb-6 text-center">
            {foto ? <FoodPhoto src={foto} kecil className="size-16 rounded-full!" /> : <Inisial nama={lawan} besar />}
            <div>
              <p className="font-semibold">Belum ada pesan.</p>
              <p className="mt-1 max-w-[28ch] text-sm text-pretty text-muted">
                {sebagai === 'pembeli' ? `Kabari ${lawan} kalau kamu terlambat atau punya permintaan khusus.` : `Kabari ${lawan} kalau pesanan sudah siap atau ada menu yang habis.`}
              </p>
            </div>
          </div>
        ) : (
          <ol aria-label="Pesan" className="mt-auto flex flex-col">
            {pesan.map((m, i) => {
              const milikku = m.from === sebagai
              const sebelum = pesan[i - 1]
              const sesudah = pesan[i + 1]
              const awalKelompok = !sebelum || sebelum.from !== m.from || m.at - sebelum.at > JEDA_KELOMPOK
              const akhirKelompok = !sesudah || sesudah.from !== m.from || sesudah.at - m.at > JEDA_KELOMPOK
              return (
                <li key={i} className={`flex max-w-[85%] flex-col sm:max-w-[75%] ${milikku ? 'items-end self-end' : 'items-start self-start'} ${awalKelompok && i > 0 ? 'mt-3' : i > 0 ? 'mt-0.5' : ''}`}>
                  <span className="sr-only">{milikku ? 'Kamu' : lawan}, </span>
                  <Gelembung milikku={milikku} awal={awalKelompok} akhir={akhirKelompok} baru={i >= awal}>
                    {m.text}
                  </Gelembung>
                  {akhirKelompok && (
                    <p className="tabular mt-1 px-1 text-xs text-muted">
                      {clockFromMs(m.at)}
                      {milikku && <span> · {dibacaLawan >= m.at ? 'Dibaca' : 'Terkirim'}</span>}
                    </p>
                  )}
                </li>
              )
            })}
          </ol>
        )}
      </div>
      <div className="shrink-0 border-t border-line-soft bg-surface px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-5">
        {terbuka ? (
          <>
            {/* Balasan cepat menyingkir selama pengguna mengetik, supaya ruang pesan di HP tidak habis saat papan ketik muncul.
                Di HP satu baris geser dari tepi ke tepi layar seperti chat Gojek; di jendela iPad dan laptop turun ke baris
                berikut, supaya tidak ada chip yang terpotong di tepi jendela (foto Haidar, 13 Desember). */}
            <div className={`-mx-4 grid transition-[grid-template-rows,opacity] duration-(--gerak-cepat) ease-(--kurva-lembar) sm:mx-0 ${teks ? 'grid-rows-[0fr] opacity-0' : 'grid-rows-[1fr]'}`} inert={!!teks}>
              <div className="min-h-0 overflow-hidden">
                <div role="group" aria-label="Balasan cepat" className="geser-baris no-scrollbar flex gap-2 overflow-x-auto px-4 pb-3 sm:flex-wrap sm:overflow-visible sm:px-0 sm:[mask-image:none]">
                  {BALASAN[sebagai].map((b) => (
                    <button
                      key={b}
                      type="button"
                      onClick={() => kirim(b)}
                      className="min-h-11 shrink-0 rounded-full border border-line-soft bg-surface-2 px-4 text-sm font-semibold transition-[scale,background-color] duration-(--gerak-kilat) hover:bg-line-soft active:scale-[0.96]"
                    >
                      {b}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <KotakKetik
              id={idTeks}
              label="Tulis pesan"
              value={teks}
              onChange={setTeks}
              onSubmit={() => kirim(teks)}
              placeholder="Tulis pesan"
              maks={CHAT_LIMIT}
              bisaKirim={!!teks.trim()}
              labelKirim="Kirim pesan"
              invalid={!!error}
              describedBy={error ? `${idTeks}-galat` : undefined}
            />
            {(error || teks.length > CHAT_LIMIT - 40) && (
              <div className="mt-2 flex items-start justify-between gap-3 px-2 text-sm">
                {error ? (
                  <p id={`${idTeks}-galat`} role="alert" className="text-danger">
                    {error}
                  </p>
                ) : (
                  <span />
                )}
                {teks.length > CHAT_LIMIT - 40 && (
                  <p className="tabular shrink-0 text-muted">
                    {teks.length}/{CHAT_LIMIT}
                  </p>
                )}
              </div>
            )}
          </>
        ) : (
          <p className="py-2 text-center text-sm text-muted">Pesanan sudah berakhir, jadi chat ditutup.</p>
        )}
      </div>
    </Dialog>
  )
}

// Tombol pembuka chat dengan jumlah pesan yang belum dibaca. Jumlahnya ikut dibacakan pembaca layar.
export function TombolChat({ belum, label, onClick, className }: { belum: number; label: string; onClick: () => void; className?: string }) {
  return (
    <Button small icon={<Icon name="obrolan" />} onClick={onClick} className={className}>
      {label}
      {belum > 0 && (
        <span className="tabular inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-danger px-1.5 text-xs leading-none font-extrabold text-surface">
          {belum}
          <span className="sr-only"> pesan baru</span>
        </span>
      )}
    </Button>
  )
}
