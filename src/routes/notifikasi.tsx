import { Icon } from '@/components/icons'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { EmptyState, PageHeader, useNow } from '@/components/ui'
import { demo, useDemo } from '@/demo/store'
import { clockFromMs, dayLabel, wibDate } from '@/demo/time'
import { ACCOUNTS } from '@/lib/roles'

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
    <div className="mx-auto max-w-2xl">
      <PageHeader title="Notifikasi" description={`Untuk akun ${ACCOUNTS.find((a) => a.id === role)?.name}`} />
      {list.length === 0 ? (
        <EmptyState title="Belum ada notifikasi" body="Kabar tentang pesanan akan muncul di sini." />
      ) : (
        <ul className="space-y-2">
          {list.map((n) => {
            const fresh = unreadAtOpen.has(n.id)
            return (
              <li key={n.id}>
                <button
                  type="button"
                  onClick={() => void navigate({ href: n.url })}
                  className={`flex w-full items-start gap-3 rounded-3xl p-4 text-left transition hover:bg-surface-2 active:scale-[0.99] ${fresh ? 'bg-surface ring-2 ring-kuning' : 'bg-surface'}`}
                >
                  <Icon name="notifikasi" size={22} active={fresh} className="mt-0.5 text-muted" />
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold">
                      {n.title}
                      {fresh && <span className="sr-only"> (baru)</span>}
                    </span>
                    <span className="block text-sm">{n.body}</span>
                  </span>
                  <span className="tabular shrink-0 text-sm text-muted">
                    {wibDate(n.at) === wibDate(now) ? clockFromMs(n.at) : dayLabel(wibDate(n.at), wibDate(now))}
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
