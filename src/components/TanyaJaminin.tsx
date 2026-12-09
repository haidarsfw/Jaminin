import { Link } from '@tanstack/react-router'
import { useId, useState } from 'react'
import { useDemo } from '@/demo/store'
import { rupiah } from '@/lib/format'
import { katalogTanya, TANYA_MAKS, TANYA_TIDAK_TERSEDIA, tanyaJaminin, type HasilTanya } from '@/lib/tanya'
import { bunyi } from '@/lib/sound'
import { Icon } from './icons'
import { Dialog, FoodPhoto, Input, Notice, useNow } from './ui'

// Contoh pertanyaan, sesuai dua permintaan dosen: menu sesuai jam dan rentang harga (I6), dan pertanyaan umum.
const CONTOH = ['Makan berat di bawah Rp20.000', 'Minuman dingin yang paling cepat diambil', 'Bagaimana cara membatalkan pesanan?']

// Draf tampilan: kartu pembuka di Beranda dan lembar tanya jawab. Satu pertanyaan, satu jawaban, tanpa riwayat.
export function TanyaJaminin() {
  const [buka, setBuka] = useState(false)
  return (
    <>
      <button
        type="button"
        onClick={() => setBuka(true)}
        className="kartu flex w-full items-center gap-3 rounded-3xl bg-surface p-4 text-left transition-transform duration-(--gerak-kilat) active:scale-[0.98]"
      >
        <span aria-hidden="true" className="jam-lembut flex size-12 shrink-0 items-center justify-center rounded-2xl">
          <Icon name="obrolan" size={24} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-bold">Tanya Jaminin</span>
          <span className="block text-sm text-muted">Minta saran menu sesuai harga dan jam ambil. Dijawab AI.</span>
        </span>
        <Icon name="kanan" size={20} className="shrink-0 text-muted" />
      </button>
      {buka && <LembarTanya onClose={() => setBuka(false)} />}
    </>
  )
}

function LembarTanya({ onClose }: { onClose: () => void }) {
  const state = useDemo()
  const now = useNow(15_000)
  const [teks, setTeks] = useState('')
  const [ditanya, setDitanya] = useState<string | null>(null)
  const [hasil, setHasil] = useState<HasilTanya | null>(null)
  const [memuat, setMemuat] = useState(false)
  const [gagal, setGagal] = useState(false)
  const idTeks = useId()

  async function kirim(isi: string) {
    const q = isi.trim()
    if (!q || memuat) return
    setMemuat(true)
    setGagal(false)
    setHasil(null)
    setDitanya(q)
    setTeks('')
    bunyi.kirim()
    try {
      setHasil(await tanyaJaminin(q, state, now))
    } catch {
      setGagal(true)
    } finally {
      setMemuat(false)
    }
  }

  // Kartu menu memakai data Jaminin saat ini, bukan teks AI, jadi harga dan jam ambil selalu benar.
  const katalog = hasil ? katalogTanya(state, now) : []
  const saran = (hasil?.menu ?? [])
    .map((id) => {
      const tenant = state.tenants.find((t) => t.items.some((i) => i.id === id))
      const item = tenant?.items.find((i) => i.id === id)
      const info = katalog.find((k) => k.id === id)
      return tenant && item && info ? { tenant, item, jam: info.jam } : null
    })
    .filter((x) => x !== null)

  return (
    <Dialog open onClose={onClose} title="Tanya Jaminin" subtitle="Dijawab AI, bisa keliru.">
      <div aria-live="polite" className="space-y-3">
        {!ditanya && (
          <>
            <p className="text-muted">Tulis kebutuhanmu, misalnya batas harga, jam ambil, atau jenis makanan. Jawabannya dibuat AI DeepSeek dari daftar menu Jaminin saat ini.</p>
            {/* Sudut 2xl, bukan pil: di HP sempit contoh yang panjang turun ke baris kedua. */}
            <div role="group" aria-label="Contoh pertanyaan" className="flex flex-col items-start gap-2">
              {CONTOH.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => void kirim(c)}
                  className="min-h-11 max-w-full rounded-2xl border border-line-soft bg-surface-2 px-4 py-2.5 text-left text-sm font-semibold transition-[transform,background-color] duration-(--gerak-kilat) hover:bg-line-soft active:scale-[0.97]"
                >
                  {c}
                </button>
              ))}
            </div>
          </>
        )}
        {ditanya && (
          <p className="ml-auto w-fit max-w-[85%] rounded-3xl rounded-br-lg bg-accent px-4 py-2 text-pretty text-on-accent">
            <span className="sr-only">Pertanyaanmu: </span>
            {ditanya}
          </p>
        )}
        {memuat && (
          <p role="status" className="flex items-center gap-2 text-muted">
            <Icon name="jam" size={18} className="motion-safe:animate-spin" />
            Mencari jawaban
          </p>
        )}
        {gagal && (
          <Notice tone="warn" title={TANYA_TIDAK_TERSEDIA}>
            Kamu tetap bisa mencari menu sendiri di Beranda.
          </Notice>
        )}
        {hasil && (
          <div className="@container space-y-3">
            <p className="w-fit max-w-[92%] rounded-3xl rounded-bl-lg bg-surface-2 px-4 py-2 text-pretty">
              <span className="sr-only">Jawaban Tanya Jaminin: </span>
              {hasil.jawaban}
            </p>
            {saran.length > 0 && (
              <ul aria-label="Menu yang disarankan" className="grid gap-2 @[36rem]:grid-cols-2">
                {saran.map(({ tenant, item, jam }) => (
                  <li key={item.id}>
                    <Link
                      to="/tenant/$slug"
                      params={{ slug: tenant.slug }}
                      search={{ menu: item.id }}
                      className="kartu flex h-full gap-3 rounded-3xl bg-surface p-3 transition-colors hover:bg-surface-2"
                    >
                      <FoodPhoto src={item.photo} kecil className="size-16" />
                      <span className="flex min-w-0 flex-1 flex-col">
                        <span className="block font-semibold">{item.name}</span>
                        <span className="block text-sm text-muted">{tenant.name}</span>
                        <span className="tabular mt-auto block text-sm">
                          {rupiah(item.price)}
                          {jam && <span className="text-muted"> · siap {jam.replace(/^hari ini /, '')}</span>}
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
      <form
        className="mt-4 flex items-center gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          void kirim(teks)
        }}
      >
        <label htmlFor={idTeks} className="sr-only">
          Pertanyaan untuk Tanya Jaminin
        </label>
        <Input
          id={idTeks}
          value={teks}
          onChange={(e) => setTeks(e.target.value.slice(0, TANYA_MAKS))}
          placeholder={ditanya ? 'Tanya lagi' : 'Contoh: nasi pedas, ambil 12.15'}
          maxLength={TANYA_MAKS}
          autoComplete="off"
          enterKeyHint="send"
          className="min-w-0 flex-1"
        />
        <button
          type="submit"
          aria-label="Kirim pertanyaan"
          disabled={!teks.trim() || memuat}
          className="flex size-12 shrink-0 items-center justify-center rounded-full bg-accent text-on-accent shadow-button transition-[transform,opacity] duration-(--gerak-kilat) active:scale-[0.95] disabled:opacity-50"
        >
          <Icon name="kirim" size={22} />
        </button>
      </form>
      {teks.length > TANYA_MAKS - 50 && (
        <p className="tabular mt-1 text-right text-xs text-muted">
          {teks.length}/{TANYA_MAKS}
        </p>
      )}
    </Dialog>
  )
}
