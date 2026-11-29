import 'glisse/styles.css'
import { Link } from '@tanstack/react-router'
import { Button as GlassButton, TabBar } from 'glisse'
import { forwardRef, type AnchorHTMLAttributes, type ReactNode } from 'react'

// Varian kaca (glisse) untuk perbandingan dengan gaya datar. Dimuat terpisah, jadi tidak menambah beban gaya datar.
const RouterLink = forwardRef<HTMLAnchorElement, AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }>(function RouterLink({ href, ...rest }, ref) {
  return <Link to={href} ref={ref} {...rest} />
})

export default function GlassTabBar({ items, value }: { items: { value: string; label: string; icon: ReactNode }[]; value: string | null }) {
  return (
    <TabBar
      aria-label="Menu utama"
      items={items.map((i) => ({ ...i, href: i.value }))}
      value={value}
      link={RouterLink}
      style={{ ['--lg-fill' as string]: 'var(--c-accent)' }}
    />
  )
}

export function GlassBack({ onClick, label, icon }: { onClick: () => void; label: string; icon: ReactNode }) {
  return <GlassButton aria-label={label} icon={icon} onClick={onClick} />
}
