import 'glisse/styles.css'
import { Link } from '@tanstack/react-router'
import { ketukTabAktif } from '@/lib/pindahTab'
import { Button as GlassButton, Glass, TabBar } from 'glisse'
import { createContext, forwardRef, memo, use, type AnchorHTMLAttributes, type ReactNode } from 'react'

// Kaca (glisse, Liquid Glass) untuk navigasi bawah di HP dan tombol bulat di atas foto. Pilihan Haidar: kaca putih
// dengan pil biru tua (di tema gelap kacanya ikut gelap).
// Tab yang nilainya bukan alamat (tanpa garis miring di depan) adalah tombol aksi, misalnya tab Tanya yang membuka lembar.
// Glisse tidak memindahkan sorotan untuk tab yang bukan tautan, jadi sorotan tetap di halaman yang sedang dibuka.
const AksiTab = createContext<(() => void) | undefined>(undefined)

const RouterLink = forwardRef<HTMLAnchorElement, AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }>(function RouterLink({ href, onClick, ...rest }, ref) {
  const aksi = use(AksiTab)
  if (!href.startsWith('/'))
    return (
      <button
        type="button"
        aria-haspopup="dialog"
        className={rest.className}
        onClick={(e) => {
          // Glisse mengetuk tab sendiri saat jari diangkat, lalu menolak klik asli sesudahnya lewat preventDefault.
          if (!e.defaultPrevented) aksi?.()
        }}
      >
        {rest.children}
      </button>
    )
  // Hanya tab yang persis cocok dengan alamat yang ditandai halaman ini, supaya /penjual tidak ikut aktif di /penjual/menu.
  return (
    <Link
      to={href}
      ref={ref}
      activeOptions={{ exact: true }}
      {...rest}
      onClick={(e) => {
        onClick?.(e)
        ketukTabAktif(e, href)
      }}
    />
  )
})

export function GlassTabBar({ items, value, onAksi }: { items: { value: string; label: string; icon: ReactNode }[]; value: string | null; onAksi?: () => void }) {
  return (
    <div className={"kaca"}>
      <AksiTab value={onAksi}>
        <TabBar aria-label="Menu utama" items={items.map((i) => ({ ...i, href: i.value }))} value={value} link={RouterLink} />
      </AksiTab>
    </div>
  )
}

export function GlassBack({ onClick, label, icon }: { onClick: () => void; label: string; icon: ReactNode }) {
  return (
    <div className={"kaca"}>
      <GlassButton aria-label={label} icon={icon} onClick={onClick} />
    </div>
  )
}

// Kaca glisse berukuran tetap. Jangan dianimasikan ukurannya: glisse menggambar ulang rim dan pembiasan setiap kali
// ukurannya berubah. Dibungkus memo karena glisse juga menggambar ulang rim di setiap render.
export const KacaLatar = memo(function KacaLatar({ className }: { className: string }) {
  return <Glass className={className} />
})
