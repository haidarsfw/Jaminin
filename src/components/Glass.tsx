import 'glisse/styles.css'
import { Link } from '@tanstack/react-router'
import { Button as GlassButton, TabBar } from 'glisse'
import { forwardRef, type AnchorHTMLAttributes, type ReactNode } from 'react'

// Kaca (glisse, Liquid Glass) untuk navigasi bawah di HP dan tombol bulat di atas foto. Pilihan Haidar: kaca putih
// dengan pil biru tua (di tema gelap kacanya ikut gelap).
const RouterLink = forwardRef<HTMLAnchorElement, AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }>(function RouterLink({ href, ...rest }, ref) {
  // Hanya tab yang persis cocok dengan alamat yang ditandai halaman ini, supaya /penjual tidak ikut aktif di /penjual/menu.
  return <Link to={href} ref={ref} activeOptions={{ exact: true }} {...rest} />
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
