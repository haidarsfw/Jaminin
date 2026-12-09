import { createFileRoute, useLocation, useNavigate } from '@tanstack/react-router'
import { GlassBack } from '@/components/Glass'
import { Icon } from '@/components/icons'
import { useEffect, useRef, useState, type RefObject } from 'react'
import { flushSync } from 'react-dom'
import { Button, Choice, ChoiceGroup, confirmDialog, Dialog, EmptyState, FoodPhoto, Notice, Stepper, useNow } from '@/components/ui'
import { useDemo } from '@/demo/store'
import { useMundur } from '@/lib/kembali'
import { fastestPrep, firstAvailable, MAX_QUANTITY, pilihanAwal, promoJam, promoLabel } from '@/demo/rules'
import { clockLabel, wibDate } from '@/demo/time'
import type { MenuItem, OptionGroup, Tenant } from '@/demo/types'
import { addToCart, getCart, lineKey, porsiMenu, setQuantity, useCart } from '@/lib/cart'
import { bunyi } from '@/lib/sound'
import { baruDitambah, tandaiTambah, terbangKeKeranjang } from '@/lib/terbang'
import { rupiah } from '@/lib/format'
import { siapkanFotoTenant } from '@/lib/foto'
import { GERAK, KURVA_PEGAS } from '@/lib/gerak'

export const Route = createFileRoute('/tenant/$slug')({
  // ?menu=<id> dari hasil pencarian beranda langsung membuka rincian menu itu.
  validateSearch: (search: Record<string, unknown>): { menu?: string } => (typeof search.menu === 'string' ? { menu: search.menu } : {}),
  loader: ({ params }) => siapkanFotoTenant(params.slug),
  component: TenantPage,
})

const TAG: Record<string, string> = { dingin: 'Dingin', panas: 'Panas', pedas: 'Pedas' }

const SEMUA = 'semua'
// Kategori pilihan diingat per entri riwayat, jadi tombol kembali HP menampilkan daftar yang sama seperti saat
// ditinggal, sedangkan membuka tenant dari beranda selalu mulai dari Semua.
const kategoriTerakhir = new Map<string, string>()

export function prepLabel(minutes: number): string {
  return minutes > 0 ? `Siap ${minutes} menit` : 'Langsung siap'
}

function TenantPage() {
  const { slug } = Route.useParams()
  const { menu } = Route.useSearch()
  const navigate = useNavigate()
  const mundur = useMundur()
  const state = useDemo()
  const cart = useCart()
  const now = useNow(15_000)
  const tenant = state.tenants.find((t) => t.slug === slug && t.status === 'disetujui')
  const [picked, setPicked] = useState<MenuItem | null>(null)
  const kunciRiwayat = useLocation({ select: (l) => l.state.__TSR_key ?? '' })
  const [kategori, setKategori] = useState(() => kategoriTerakhir.get(kunciRiwayat) ?? SEMUA)
  const navRef = useRef<HTMLElement>(null)
  const daftarRef = useRef<HTMLDivElement>(null)
  const fromSearch = menu ? tenant?.items.find((i) => i.id === menu && i.available) : undefined
  const selected = picked ?? fromSearch ?? null

  if (!tenant) return <EmptyState title="Tenant tidak ditemukan" body="Tenant ini belum buka di Jaminin." />

  const kategoriAda = tenant.categories.filter((c) => tenant.items.some((i) => i.categoryId === c.id))
  const tampil = kategoriAda.some((c) => c.id === kategori) ? kategori : SEMUA

  // Chip menyaring daftar di tempat. Halaman tidak digulir, kecuali baris chip sedang menempel di atas: daftar baru
  // lalu mulai tepat di bawah baris chip, jadi baris chip dan layar tidak bergeser sama sekali.
  function pilihKategori(id: string) {
    if (id === tampil) return
    bunyi.pilih()
    const nav = navRef.current
    const daftar = daftarRef.current
    let tujuan: number | null = null
    if (nav && daftar) {
      const atas = parseFloat(getComputedStyle(nav).top) || 0
      const jarak = parseFloat(getComputedStyle(daftar).marginTop) || 0
      const pas = Math.round(daftar.getBoundingClientRect().top + window.scrollY - atas - nav.offsetHeight - jarak)
      if (window.scrollY >= pas - 1) tujuan = pas
    }
    kategoriTerakhir.set(kunciRiwayat, id)
    flushSync(() => setKategori(id))
    if (tujuan !== null) window.scrollTo({ top: tujuan, behavior: 'instant' })
    if (daftar && !matchMedia('(prefers-reduced-motion: reduce)').matches)
      daftar.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: GERAK.cepat, easing: KURVA_PEGAS })
  }

  const prep = fastestPrep(tenant)
  const earliest = prep === null ? null : firstAvailable(tenant, state.orders, prep, now)

  // Chip pertama (jam siap atau tutup) dan promo diberi warna; sisanya netral.
  const chips = [
    { teks: tenant.paused ? 'Tutup sementara' : earliest ? `Siap ${earliest.date === wibDate(now) ? '' : 'besok '}${clockLabel(earliest.minutes)}` : null, warna: tenant.paused ? 'bg-warn-bg text-warn-ink' : 'bg-ok-soft text-ok' },
    { teks: tenant.promo?.active ? `Promo ${promoLabel(tenant.promo)} jam ${promoJam(tenant.promo)}` : null, warna: 'bg-ok-soft text-ok' },
    { teks: 'Buka 24 jam (demo)', warna: 'bg-surface-2 text-ink' },
    { teks: `Terima ${tenant.quota} pesanan tiap jam ambil`, warna: 'bg-surface-2 text-ink' },
  ].filter((c) => c.teks)

  return (
    // Keranjang ada di menu samping pada layar lebar dan bilah melayang di HP (keputusan Haidar 4 Desember).
    <div>
    <div className="min-w-0">
      <div className="relative -mx-4 -mt-4 md:mx-0 md:mt-0">
        <FoodPhoto src={tenant.photo} utama className="foto-tenant-besar h-52 w-full !rounded-none md:h-72 md:!rounded-[2rem]" />
        <span aria-hidden="true" className="foto-kartu-tujuan pointer-events-none absolute inset-0" />
        <span aria-hidden="true" className="foto-lapis-tujuan pointer-events-none absolute inset-0" />
        <div className="tenant-kembali absolute top-3 left-3 md:top-4 md:left-4">
          <GlassBack label="Kembali ke beranda" icon={<Icon name="kembali" size={22} />} onClick={() => mundur('/') || void navigate({ to: '/' })} />
        </div>
      </div>
      <div className="tenant-info relative -mt-8 rounded-3xl border border-line-soft bg-surface p-5 shadow-raised md:mx-6 md:-mt-12">
        <h1 className="text-2xl leading-tight font-bold">{tenant.name}</h1>
        <p className="mt-1 text-sm text-muted">
          {tenant.description} {tenant.kiosk}.
        </p>
        <ul className="mt-3 flex flex-wrap gap-2" aria-label="Info tenant">
          {chips.map((c) => (
            <li key={c.teks} className={`tabular rounded-full px-3 py-1 text-xs font-semibold ${c.warna}`}>
              {c.teks}
            </li>
          ))}
        </ul>
        {tenant.paused && <p className="mt-3 text-sm font-semibold text-warn-ink">Menu tetap bisa dilihat, tetapi pesanan baru belum diterima.</p>}
        <p className="mt-3 text-xs text-muted">Jam siap dihitung dari menu tercepat. Menu, harga, dan lama menyiapkan adalah contoh untuk demo.</p>
      </div>

      {kategoriAda.length > 1 && <SaringKategori ref={navRef} categories={kategoriAda} aktif={tampil} onPilih={pilihKategori} />}

      {/* Daftar tersaring setinggi layar, supaya daftar yang memendek tidak menarik halaman ke atas. */}
      <div ref={daftarRef} className={`mt-4 space-y-6 ${tampil === SEMUA ? '' : 'min-h-lvh'}`}>
        {tenant.categories.map((category) => {
          const items = tenant.items.filter((i) => i.categoryId === category.id)
          if (items.length === 0) return null
          // Bagian yang tersaring disembunyikan, bukan dibuang, supaya fotonya tidak dimuat dan digambar ulang.
          return (
            <section key={category.id} hidden={tampil !== SEMUA && tampil !== category.id} aria-labelledby={`judul-${category.id}`}>
              <h2 id={`judul-${category.id}`} className="mb-2 px-1 text-lg font-bold">
                {category.name}
              </h2>
              {/* Kolom sempit (HP): baris dengan foto di kanan. Kolom 32rem ke atas: kartu foto besar, 2 sampai 4 kolom. */}
              <div className="@container">
              <ul className="muncul-urut grid gap-3 @lg:auto-rows-fr @lg:grid-cols-2 @lg:gap-4 @[44rem]:grid-cols-3 @6xl:grid-cols-4">
                {items.map((item) => {
                  // Menu tanpa pilihan bisa langsung ditambah dari daftar, seperti tombol Tambah di GoFood dan GrabFood.
                  const simple = item.optionGroups.length === 0
                  const line = simple ? cart?.lines.find((l) => l.key === lineKey(item.id, [])) : undefined
                  const inCart = cart?.tenantId === tenant.id ? porsiMenu(cart, item.id) : 0
                  return (
                    <li key={item.id} className="relative">
                      <button
                        type="button"
                        onClick={() => setPicked(item)}
                        disabled={!item.available}
                        className="flex h-full w-full items-stretch gap-3 overflow-hidden kartu rounded-3xl bg-surface p-3 text-left transition hover:bg-surface-2 active:scale-[0.99] disabled:cursor-not-allowed disabled:active:scale-100 @lg:flex-col @lg:gap-0 @lg:p-0"
                      >
                        {/* Kartu besar setinggi sama dan harga menempel di dasar, jadi harga sejajar di semua kartu walau nama dua baris. */}
                        <span className={`order-1 min-w-0 flex-1 py-1 @lg:order-2 @lg:flex @lg:flex-col @lg:px-4 @lg:pt-3 @lg:pb-17 ${item.available ? '' : 'opacity-60'}`}>
                          <span className="block font-semibold text-balance">{item.name}</span>
                          <span className="mt-0.5 block text-sm text-muted">
                            {[prepLabel(item.prepMinutes), ...item.tags.map((t) => TAG[t] ?? t), item.optionGroups.length ? 'Ada pilihan' : null].filter(Boolean).join(' · ')}
                          </span>
                          <span className="tabular mt-2 block font-bold @lg:mt-auto @lg:pt-2 @lg:text-lg @lg:font-extrabold">{rupiah(item.price)}</span>
                          {!item.available && <span className="mt-1 block text-sm font-semibold text-danger">Habis</span>}
                          {inCart >= MAX_QUANTITY ? (
                            <span className="mt-1 block text-sm font-semibold text-muted">Maksimal {MAX_QUANTITY} porsi</span>
                          ) : (
                            inCart > 0 && !simple && <span className="mt-1 block text-sm font-semibold text-ok">{inCart} di keranjang</span>
                          )}
                        </span>
                        {/* Ruang 22 px di bawah foto untuk separuh tombol Tambah (44 px), supaya tombolnya tetap di dalam kartu. */}
                        <span className="order-2 shrink-0 pb-5.5 @lg:order-1 @lg:pb-0">
                          <FoodPhoto src={item.photo} className={`size-30 @lg:aspect-[4/3] @lg:h-auto @lg:w-full @lg:!rounded-b-none @lg:!rounded-t-[calc(1.5rem-1px)] ${item.available ? '' : 'grayscale'}`} />
                        </span>
                      </button>
                      {item.available && (
                        // Baris (HP): tombol di tengah foto dan menimpa separuh tepi bawahnya. Kartu foto: tombol selebar kartu di dasar.
                        <div className="absolute right-3 bottom-3 flex w-30 justify-center @lg:left-4 @lg:right-4 @lg:bottom-4 @lg:w-auto">
                          {line ? (
                            <Stepper value={line.quantity} onChange={(q) => setQuantity(line.key, q)} label={`Jumlah ${item.name}`} compact masuk={baruDitambah(line.key)} className="@lg:w-full" />
                          ) : (
                            <button
                              type="button"
                              aria-label={`Tambah ${item.name}`}
                              onClick={(e) => (simple ? void quickAdd(tenant, item, e.currentTarget.closest('li')) : setPicked(item))}
                              className="flex h-11 w-full items-center justify-center gap-1 rounded-full bg-accent text-sm font-semibold text-on-accent shadow-raised transition-transform active:scale-[0.96]"
                            >
                              <Icon name="tambah" size={16} />
                              Tambah
                            </button>
                          )}
                        </div>
                      )}
                    </li>
                  )
                })}
              </ul>
              </div>
            </section>
          )
        })}
      </div>
    </div>

      {selected && (
        <ItemDialog
          item={selected}
          tenant={tenant}
          onClose={() => {
            setPicked(null)
            if (menu) void navigate({ to: '/tenant/$slug', params: { slug }, search: {}, replace: true })
          }}
        />
      )}
    </div>
  )
}

// Baris chip penyaring kategori yang menempel di atas saat digulir, dengan Semua di depan.
function SaringKategori({
  ref,
  categories,
  aktif,
  onPilih,
}: {
  ref: RefObject<HTMLElement | null>
  categories: { id: string; name: string }[]
  aktif: string
  onPilih: (id: string) => void
}) {
  // Chip aktif selalu terlihat di baris chip yang bisa digeser.
  useEffect(() => {
    const nav = ref.current
    const chip = nav?.querySelector<HTMLElement>(`[data-kat="${aktif}"]`)
    if (!nav || !chip) return
    const kiri = chip.offsetLeft - (nav.clientWidth - chip.offsetWidth) / 2
    const halus = !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    nav.scrollTo({ left: Math.max(0, kiri), behavior: halus ? 'smooth' : 'instant' })
  }, [aktif, ref])

  return (
    <nav ref={ref} aria-label="Saring menu" className="no-scrollbar sticky top-[env(safe-area-inset-top)] z-20 -mx-4 mt-4 flex gap-2 overflow-x-auto bg-canvas px-4 py-2 md:top-0 md:mx-0 md:px-0">
      {[{ id: SEMUA, name: 'Semua' }, ...categories].map((c) => (
        <button
          key={c.id}
          type="button"
          data-kat={c.id}
          aria-pressed={aktif === c.id}
          onClick={() => onPilih(c.id)}
          className={`flex min-h-11 shrink-0 items-center rounded-full px-4 text-sm font-semibold transition-transform duration-(--gerak-kilat) active:scale-[0.97] ${aktif === c.id ? 'bg-accent text-on-accent shadow-button' : 'kartu bg-surface text-ink hover:bg-surface-2'}`}
        >
          {c.name}
        </button>
      ))}
    </nav>
  )
}

async function confirmSwitch(tenant: Tenant): Promise<boolean> {
  const current = getCart()
  if (!current || current.tenantId === tenant.id) return true
  return confirmDialog(`Ganti keranjang? Isi keranjang dari ${current.tenantName} akan dihapus, karena satu pesanan hanya untuk satu tenant.`)
}

async function quickAdd(tenant: Tenant, item: MenuItem, from: Element | null) {
  if (!(await confirmSwitch(tenant))) return
  tandaiTambah(lineKey(item.id, []))
  addToCart({ id: tenant.id, slug: tenant.slug, name: tenant.name }, { menuItemId: item.id, name: item.name, unitPrice: item.price, prepMinutes: item.prepMinutes, optionIds: [], optionLabels: [], quantity: 1 })
  bunyi.tambah()
  terbangKeKeranjang(from)
}

function ItemDialog({ item, tenant, onClose }: { item: MenuItem; tenant: Tenant; onClose: () => void }) {
  const groups = item.optionGroups
  // Pilihan terakhir untuk menu ini langsung terpilih kalau masih ada di menu (permintaan 57).
  const ingat = useDemo().profile.terakhir?.pilihan?.[item.id]
  const [picked, setPicked] = useState<Record<string, string[]>>(() => pilihanAwal(item, ingat))
  const [diingat, setDiingat] = useState(() => Object.values(pilihanAwal(item, ingat)).some((ids) => ids.length > 0))
  const [quantity, setQuantity] = useState(1)
  const [error, setError] = useState<string | null>(null)
  const cart = useCart()
  // Porsi menu ini yang sudah di keranjang tenant yang sama; keranjang tenant lain akan diganti, jadi tidak dihitung.
  const diKeranjang = cart?.tenantId === tenant.id ? porsiMenu(cart, item.id) : 0
  const sisa = MAX_QUANTITY - diKeranjang
  const jumlah = Math.min(quantity, Math.max(1, sisa))
  const groupRefs = useRef<Record<string, HTMLFieldSetElement | null>>({})
  const photoRef = useRef<HTMLDivElement>(null)
  // Setelah Tambah, lembar turun keluar dulu sambil fotonya terbang, baru dilepas oleh induk.
  const [open, setOpen] = useState(true)
  const menambah = useRef(false)

  const optionIds = Object.values(picked).flat()
  const allOptions = groups.flatMap((g) => g.options)
  const unitPrice = item.price + optionIds.reduce((sum, id) => sum + (allOptions.find((o) => o.id === id)?.priceDelta ?? 0), 0)

  function toggle(group: OptionGroup, optionId: string, checked: boolean) {
    setError(null)
    setDiingat(false)
    setPicked((prev) => {
      const current = prev[group.id] ?? []
      if (group.maxSelect === 1) return { ...prev, [group.id]: checked ? [optionId] : [] }
      if (checked && current.length >= group.maxSelect) return prev
      return { ...prev, [group.id]: checked ? [...current, optionId] : current.filter((id) => id !== optionId) }
    })
  }

  async function add() {
    if (menambah.current) return
    const missing = groups.find((g) => (picked[g.id]?.length ?? 0) < g.minSelect)
    if (missing) {
      setError(`Pilih ${missing.name.toLowerCase()} dulu.`)
      // Bawa pembeli ke kelompok yang belum dipilih, seperti Uber Eats menandai pilihan wajib yang terlewat.
      const el = groupRefs.current[missing.id]
      el?.scrollIntoView({ block: 'center', behavior: 'smooth' })
      el?.querySelector('input')?.focus({ preventScroll: true })
      return
    }
    menambah.current = true
    if (!(await confirmSwitch(tenant))) {
      menambah.current = false
      return
    }
    addToCart(
      { id: tenant.id, slug: tenant.slug, name: tenant.name },
      {
        menuItemId: item.id,
        name: item.name,
        unitPrice,
        prepMinutes: item.prepMinutes,
        optionIds,
        optionLabels: optionIds.map((id) => allOptions.find((o) => o.id === id)?.name ?? ''),
        quantity: jumlah,
      },
    )
    bunyi.tambah()
    terbangKeKeranjang(photoRef.current)
    setOpen(false)
  }

  return (
    <Dialog open={open} onClose={onClose} onExited={onClose} title={item.name}>
      <div className="space-y-4">
        <div ref={photoRef}>
          <FoodPhoto src={item.photo} utama className="aspect-[4/3] max-h-64 w-full !rounded-3xl" iconSize={48} />
        </div>
        <p>
          <span className="tabular text-lg font-bold">{rupiah(item.price)}</span>
          <span className="text-muted"> · {prepLabel(item.prepMinutes)}</span>
        </p>
        {diingat && (
          <p className="flex items-center gap-2 text-sm text-muted">
            <Icon name="ulang" size={16} className="shrink-0" />
            Pilihan terakhirmu sudah terpilih.
          </p>
        )}
        {groups.map((group) => (
          <fieldset
            key={group.id}
            ref={(el) => {
              groupRefs.current[group.id] = el
            }}
            className="scroll-mt-16 space-y-2"
          >
            <legend className="flex w-full items-center justify-between gap-2 font-semibold">
              {group.name}
              <span className={`rounded-full px-2.5 py-1 text-xs leading-none font-semibold ${group.minSelect > 0 && (picked[group.id]?.length ?? 0) < group.minSelect ? 'bg-warn-bg text-warn-ink' : 'bg-canvas text-muted'}`}>
                {group.minSelect > 0 ? `Wajib, pilih ${group.minSelect}` : group.maxSelect > 1 ? `Opsional, maksimal ${group.maxSelect}` : 'Opsional'}
              </span>
            </legend>
            <ChoiceGroup>
              {group.options.map((option) => (
                <Choice
                  key={option.id}
                  type={group.maxSelect === 1 && group.minSelect >= 1 ? 'radio' : 'checkbox'}
                  name={group.id}
                  value={option.id}
                  checked={(picked[group.id] ?? []).includes(option.id)}
                  onChange={(checked) => toggle(group, option.id, checked)}
                >
                  <span className="flex justify-between gap-2">
                    <span>{option.name}</span>
                    {option.priceDelta > 0 && <span className="tabular text-muted">+{rupiah(option.priceDelta)}</span>}
                  </span>
                </Choice>
              ))}
            </ChoiceGroup>
          </fieldset>
        ))}
        <div className="flex items-center justify-between">
          <span className="font-semibold">Jumlah</span>
          <Stepper value={jumlah} onChange={setQuantity} min={1} max={Math.max(1, sisa)} label="Jumlah" />
        </div>
        {jumlah >= sisa && (
          <p className="-mt-2 text-right text-sm text-muted">
            {sisa <= 0 ? `Sudah ${MAX_QUANTITY} porsi di keranjang, batas satu menu per pesanan.` : `Satu menu paling banyak ${MAX_QUANTITY} porsi per pesanan${diKeranjang > 0 ? `, ${diKeranjang} sudah di keranjang` : ''}.`}
          </p>
        )}
        <div className="sticky bottom-0 z-10 -mx-5 -mb-5 space-y-2 bg-surface px-5 sm:rounded-b-[2rem] pt-3 pb-5 shadow-[0_-1px_0_var(--c-line-soft)]">
          {error && <Notice tone="error">{error}</Notice>}
          {/* HP 320 px: harga ratusan ribu membuat teks lebih lebar dari tombol, jadi teks boleh turun baris. */}
          <Button icon={<Icon name="tambah" />} variant="primary" full large disabled={sisa <= 0} onClick={() => void add()} className="max-[22.5rem]:px-4 max-[22.5rem]:text-base max-[22.5rem]:leading-tight max-[22.5rem]:whitespace-normal">
            Tambah ke keranjang, {rupiah(unitPrice * jumlah)}
          </Button>
        </div>
      </div>
    </Dialog>
  )
}
