import { tautanWa } from '@/lib/bantuan'
import { Icon } from './icons'
import { buttonClass } from './ui'

type Varian = 'primary' | 'secondary' | 'quiet'

// Membuka WhatsApp tim Jaminin di tab atau aplikasi baru dengan teks awal yang sudah terisi.
export function TombolWa({ teks, label = 'Hubungi tim Jaminin', varian = 'secondary', className = '' }: { teks: string; label?: string; varian?: Varian; className?: string }) {
  return (
    <a href={tautanWa(teks)} target="_blank" rel="noopener noreferrer" className={`${buttonClass(varian, true)} ${className}`}>
      <Icon name="obrolan" />
      {label}
      <span className="sr-only"> lewat WhatsApp, terbuka di jendela baru</span>
    </a>
  )
}
