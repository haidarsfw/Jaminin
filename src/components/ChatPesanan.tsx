import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { CHAT_LIMIT, chatBelumDibaca, chatTerbuka } from '@/demo/engine'
import { demo } from '@/demo/store'
import { clockFromMs } from '@/demo/time'
import type { Order, PihakChat } from '@/demo/types'
import { errorMessage } from '@/lib/errors'
import { bunyi } from '@/lib/sound'
import { Icon } from './icons'
import { Button, Dialog, Input } from './ui'

// Balasan cepat yang disetujui Haidar (keputusan kecil nomor 18).
const BALASAN: Record<PihakChat, string[]> = {
  pembeli: ['Saya sudah di depan tenant', 'Saya terlambat 5 menit', 'Tolong tanpa sambal', 'Terima kasih'],
  penjual: ['Pesanan siap, silakan ambil', 'Mohon tunggu sebentar', 'Ada menu yang habis', 'Terima kasih'],
}

// Chat simulasi satu pesanan (I7, I11). Tanpa server, pesan hanya sampai ke akun lawan bicara di perangkat yang sama.
export function ChatPesanan({ order: o, sebagai, lawan, subjudul, onClose }: { order: Order; sebagai: PihakChat; lawan: string; subjudul: string; onClose: () => void }) {
  const [teks, setTeks] = useState('')
  const [error, setError] = useState<string | null>(null)
  const daftar = useRef<HTMLOListElement>(null)
  const idTeks = useId()
  const pesan = o.chat ?? []
  const terbuka = chatTerbuka(o)
  const belum = chatBelumDibaca(o, sebagai)

  useEffect(() => {
    if (belum > 0) demo.readChat(o.id, sebagai)
  }, [belum, o.id, sebagai])

  // Pesan terbaru selalu terlihat, termasuk saat lawan bicara membalas selagi chat terbuka.
  useLayoutEffect(() => {
    const el = daftar.current
    if (el) el.scrollTop = el.scrollHeight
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

  return (
    <Dialog open onClose={onClose} title={`Chat ${lawan}`} subtitle={subjudul}>
      <p className="text-sm text-muted">Chat simulasi: pesan hanya sampai ke akun {sebagai === 'pembeli' ? 'Penjual' : 'Pembeli'} di perangkat ini.</p>
      <ol ref={daftar} aria-label="Pesan" className="my-3 max-h-[42dvh] min-h-36 space-y-2 overflow-y-auto overscroll-contain rounded-2xl bg-canvas p-3">
        {pesan.length === 0 ? (
          <li className="py-8 text-center text-sm text-muted">Belum ada pesan.</li>
        ) : (
          pesan.map((m, i) => {
            const milikku = m.from === sebagai
            return (
              <li key={i} className={`flex ${milikku ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] rounded-3xl px-4 py-2 ${milikku ? 'rounded-br-lg bg-accent text-on-accent' : 'rounded-bl-lg bg-surface text-ink shadow-[0_0_0_1px_var(--c-line-soft)]'}`}>
                  <span className="sr-only">{milikku ? 'Kamu' : lawan}, </span>
                  <p className="text-pretty">{m.text}</p>
                  <p className={`tabular mt-0.5 text-right text-xs ${milikku ? 'text-on-accent' : 'text-muted'}`}>{clockFromMs(m.at)}</p>
                </div>
              </li>
            )
          })
        )}
      </ol>
      {terbuka ? (
        <>
          <div role="group" aria-label="Balasan cepat" className="geser-baris no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 pb-3">
            {BALASAN[sebagai].map((b) => (
              <button
                key={b}
                type="button"
                onClick={() => kirim(b)}
                className="min-h-11 shrink-0 rounded-full border border-line-soft bg-surface-2 px-4 text-sm font-semibold transition-[transform,background-color] duration-(--gerak-kilat) hover:bg-line-soft active:scale-[0.97]"
              >
                {b}
              </button>
            ))}
          </div>
          <form
            className="flex items-center gap-2"
            onSubmit={(e) => {
              e.preventDefault()
              kirim(teks)
            }}
          >
            <label htmlFor={idTeks} className="sr-only">
              Tulis pesan
            </label>
            <Input
              id={idTeks}
              value={teks}
              onChange={(e) => setTeks(e.target.value.slice(0, CHAT_LIMIT))}
              placeholder="Tulis pesan"
              maxLength={CHAT_LIMIT}
              autoComplete="off"
              enterKeyHint="send"
              invalid={!!error}
              aria-describedby={error ? `${idTeks}-galat` : undefined}
              className="min-w-0 flex-1"
            />
            <button
              type="submit"
              aria-label="Kirim pesan"
              disabled={!teks.trim()}
              className="flex size-12 shrink-0 items-center justify-center rounded-full bg-accent text-on-accent shadow-button transition-[transform,opacity] duration-(--gerak-kilat) active:scale-[0.95] disabled:opacity-50"
            >
              <Icon name="kirim" size={22} />
            </button>
          </form>
          {error && (
            <p id={`${idTeks}-galat`} role="alert" className="mt-2 text-sm text-danger">
              {error}
            </p>
          )}
        </>
      ) : (
        <p className="text-sm text-muted">Pesanan sudah berakhir, jadi chat ditutup.</p>
      )}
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
