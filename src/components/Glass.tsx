import 'glisse/styles.css'
import { Link } from '@tanstack/react-router'
import { ketukTabAktif } from '@/lib/pindahTab'
import { Button as GlassButton, Glass, TabBar } from 'glisse'
import { forwardRef, memo, type AnchorHTMLAttributes, type ReactNode } from 'react'

// Kaca (glisse, Liquid Glass) untuk navigasi bawah di HP dan tombol bulat di atas foto. Pilihan Haidar: kaca putih
// dengan pil biru tua (di tema gelap kacanya ikut gelap).
const RouterLink = forwardRef<HTMLAnchorElement, AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }>(function RouterLink({ href, onClick, ...rest }, ref) {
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

export function GlassTabBar({ items, value }: { items: { value: string; label: string; icon: ReactNode }[]; value: string | null }) {
  return (
    <div className={"kaca"}>
      <TabBar aria-label="Menu utama" items={items.map((i) => ({ ...i, href: i.value }))} value={value} link={RouterLink} />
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
