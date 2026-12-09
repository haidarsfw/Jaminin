import { Icon, type IconName } from '@/components/icons'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { EmptyState, PageHeader, useNow } from '@/components/ui'
import { demo, useDemo } from '@/demo/store'
import { clockFromMs, dayLabel, wibDate } from '@/demo/time'
import type { Notice, NoticeKind } from '@/demo/types'
import { ACCOUNTS, homeOf } from '@/lib/roles'

// Ikon dan warna tiap jenis kabar, supaya isi daftar terbaca sekilas tanpa membaca judulnya.
type Tone = 'ok' | 'warn' | 'danger' | 'baru' | 'info'
const KIND: Record<NoticeKind, [IconName, Tone]> = {
  pesanan_diterima: ['centang', 'info'],
  mulai_disiapkan: ['masak', 'info'],
  siap_diambil: ['selesai', 'ok'],
  pengingat_jam_ambil: ['jam', 'warn'],
  jam_digeser: ['geser', 'warn'],
  menu_habis: ['peringatan', 'warn'],
  menu_habis_otomatis: ['peringatan', 'warn'],
  balasan_laporan: ['laporan', 'info'],
  belum_siap_boleh_batal: ['peringatan', 'warn'],
  uang_kembali: ['bayar', 'ok'],
  waktu_bayar_habis: ['jam', 'warn'],
  pesanan_selesai: ['selesai', 'ok'],
  pesanan_baru: ['bunyi', 'baru'],
  pesanan_dibatalkan: ['batal', 'danger'],
  pesanan_digeser: ['geser', 'warn'],
  diterima_pembeli: ['serahkan', 'ok'],
  pilihan_menu_habis: ['peringatan', 'warn'],
  laporan_baru: ['laporan', 'baru'],
  pendaftaran_baru: ['toko', 'baru'],
  pendaftaran_disetujui: ['toko', 'ok'],
  pendaftaran_ditolak: ['batal', 'danger'],
  setoran_terkirim: ['setoran', 'ok'],
  pesan_baru: ['obrolan', 'baru'],
}
const TONE: Record<Tone, string> = {
  ok: 'bg-ok-soft text-ok',
  warn: 'bg-warn-bg text-warn-ink',
  danger: 'bg-danger-soft text-danger',
  baru: 'bg-kuning text-on-kuning',
  info: 'bg-accent-soft text-ink',
}

export const Route = createFileRoute('/notifikasi')({
  component: NoticesPage,
})

// Notifikasi untuk akun yang sedang dipakai. Yang belum dibaca ditandai, lalu dianggap dibaca setelah halaman dibuka.
function NoticesPage() {
  const state = useDemo()
  const navigate = useNavigate()
  const now = useNow(30_000)
  const role = state.accountId!
  const list = state.notices.filter((n) => n.to === role)
  const [unreadAtOpen] = useState(() => new Set(list.filter((n) => !n.read).map((n) => n.id)))

  // Hanya akun yang membuka halaman ini yang notifikasinya ditandai terbaca. Saat ganti akun dari sini, halaman sempat
  // tampil sebagai akun baru sebelum pindah, dan notifikasi akun itu (misalnya pesanan baru) tidak boleh ikut terbaca.
  const [openedAs] = useState(role)
  useEffect(() => {
    if (role !== openedAs) return
    const ids = state.notices.filter((n) => n.to === role && !n.read).map((n) => n.id)
    if (ids.length > 0) demo.markRead(ids)
  }, [state.notices, role, openedAs])

  return (
    <div className="mx-auto max-w-2xl lg:max-w-4xl">
      <PageHeader title="Notifikasi" description={`Untuk akun ${ACCOUNTS.find((a) => a.id === role)?.name}`} back={{ to: homeOf(role), label: 'Kembali', phoneOnly: true }} />
      {list.length === 0 ? (
        <EmptyState title="Belum ada notifikasi" body="Kabar tentang pesanan akan muncul di sini." />
      ) : (
        <div className="space-y-6">
          {groupByDay(list, wibDate(now)).map(([day, items]) => (
            <section key={day} aria-label={day}>
              <h2 className="mb-2 px-4 text-sm font-semibold text-muted">{day}</h2>
              <ul className="kartu divide-y divide-line-soft overflow-hidden rounded-3xl bg-surface">
                {items.map((n) => {
                  const fresh = unreadAtOpen.has(n.id)
                  const [icon, tone] = KIND[n.kind] ?? ['notifikasi', 'info']
                  return (
                    <li key={n.id}>
                      <button
                        type="button"
                        onClick={() => void navigate({ href: n.url })}
                        className="flex w-full items-start gap-3 px-4 py-4 text-left transition-colors hover:bg-surface-2 active:bg-surface-2"
                      >
                        <span aria-hidden="true" className={`flex size-10 shrink-0 items-center justify-center rounded-full ${TONE[tone]}`}>
                          <Icon name={icon} size={20} />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center gap-2 font-semibold">
                            {fresh && <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-danger" />}
                            {n.title}
                            {fresh && <span className="sr-only"> (baru)</span>}
                          </span>
                          <span className="mt-0.5 block text-sm text-pretty text-muted">{n.body}</span>
                        </span>
                        <span className="tabular shrink-0 pt-0.5 text-sm text-muted">{clockFromMs(n.at)}</span>
                      </button>
                    </li>
                  )
                })}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  )
}

function groupByDay(list: Notice[], today: string): [string, Notice[]][] {
  const groups = new Map<string, Notice[]>()
  for (const n of [...list].sort((a, b) => b.at - a.at)) {
    const day = dayLabel(wibDate(n.at), today)
    groups.set(day, [...(groups.get(day) ?? []), n])
  }
  return [...groups]
}
