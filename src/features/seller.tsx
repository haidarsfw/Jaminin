import { useEffect, useRef, useSyncExternalStore } from 'react'
import { Icon } from '@/components/icons'
import { Button } from '@/components/ui'
import { demo, useDemo } from '@/demo/store'
import type { Tenant } from '@/demo/types'
import { GERAK, kubik, PUDAR } from '@/lib/gerak'
import { pudarSilang } from '@/lib/pindahTab'
import { beep } from '@/lib/sound'

// Tenant yang sedang diurus penjual. Akun Penjual demo mengelola semua tenant contoh, dan pilihannya diingat per tab.
const KEY = 'jaminin:tenant-aktif'
const listeners = new Set<() => void>()
let selected: string | null = (() => {
  try {
    return sessionStorage.getItem(KEY)
  } catch {
    return null
  }
})()

export function selectTenant(id: string): void {
  if (selected === id) return
  selected = id
  try {
    sessionStorage.setItem(KEY, id)
  } catch {
    // Tanpa penyimpanan, pilihan bertahan selama halaman terbuka.
  }
  listeners.forEach((l) => l())
}

const TENANT_BAWAAN = 'mama-bento'

export function useActiveTenant(): Tenant | null {
  const state = useDemo()
  const id = useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => selected,
  )
  const approved = state.tenants.filter((t) => t.status === 'disetujui')
  // Bawaan akun penjual adalah tenant paling ramai di data contoh, supaya papan pesanan tidak kosong saat demo dibuka
  // (butir 108, disetujui Haidar 13 Desember 2026).
  return approved.find((t) => t.id === id) ?? approved.find((t) => t.slug === TENANT_BAWAAN) ?? approved[0] ?? null
}

// Lonceng berayun dari engselnya dan mereda, sekali tiap dering.
const AYUN_LONCENG = [0, 16, -13, 9, -5, 2, 0].map((d) => ({ transform: `rotate(${d}deg)` }))

// Pesanan baru membunyikan alarm berulang di semua halaman penjual sampai penjual menekan Lihat. Lonceng di kartu ikut
// berayun tepat bersama bunyinya, bukan berkedip terus.
export function OrderAlarm() {
  const state = useDemo()
  const fresh = state.notices.filter((n) => n.to === 'penjual' && n.kind === 'pesanan_baru' && !n.read)
  const count = fresh.length
  const lonceng = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    if (count === 0) return
    const dering = () => {
      beep()
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
      lonceng.current?.animate(AYUN_LONCENG, { duration: GERAK.lambat + GERAK.cepat, easing: kubik(PUDAR) })
    }
    dering()
    const id = window.setInterval(dering, 2500)
    return () => window.clearInterval(id)
  }, [count])

  if (count === 0) return null
  const latest = fresh[0]
  const tenant = state.tenants.find((t) => t.id === latest.tenantId)
  return (
    <div role="alert" className="alarm-masuk flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-kuning p-4 text-on-kuning">
      <div className="flex min-w-0 items-start gap-3">
        <span ref={lonceng} className="mt-0.5 inline-flex origin-top">
          <Icon name="bunyi" size={28} />
        </span>
        <div className="min-w-0">
          <p className="text-lg font-bold">{count === 1 ? '1 pesanan baru' : `${count} pesanan baru`}</p>
          <p className="text-sm">{count === 1 ? latest.body : `Terbaru: ${tenant?.name}`}</p>
        </div>
      </div>
      <Button
        icon={<Icon name="centang" />}
        variant="gelap"
        onClick={() =>
          pudarSilang(() => {
            if (latest.tenantId) selectTenant(latest.tenantId)
            demo.markRead(fresh.map((n) => n.id))
          })
        }
      >
        Lihat
      </Button>
    </div>
  )
}
