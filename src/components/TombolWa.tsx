import { tautanWa } from '@/lib/bantuan'
import { Icon } from './icons'
import { buttonClass } from './ui'

type Varian = 'primary' | 'secondary' | 'quiet'

// Membuka WhatsApp tim Jaminin di tab atau aplikasi baru dengan teks awal yang sudah terisi.
// Versi kecil untuk kepala lembar Tanya: pil pendek, tetapi bidang ketuknya tetap setinggi 44 px. Di HP di bawah 360 px
// hanya ikonnya yang tampil, supaya judul lembar tetap satu baris.
export function TombolWa({ teks, label = 'Hubungi tim Jaminin', varian = 'secondary', kecil = false, className = '' }: { teks: string; label?: string; varian?: Varian; kecil?: boolean; className?: string }) {
  if (kecil)
    return (
      <a href={tautanWa(teks)} target="_blank" rel="noopener noreferrer" className={`group flex min-h-11 items-center rounded-full ${className}`}>
        <span className="flex h-8 items-center gap-1.5 rounded-full bg-surface-2 px-3 text-xs font-bold transition-[background-color,scale] duration-(--gerak-kilat) group-hover:bg-line-soft group-active:scale-95">
          <Icon name="obrolan" size={16} />
          <span className="max-[22.5rem]:sr-only">{label}</span>
        </span>
        <span className="sr-only"> tim Jaminin lewat WhatsApp, terbuka di jendela baru</span>
      </a>
    )
  return (
    <a href={tautanWa(teks)} target="_blank" rel="noopener noreferrer" className={`${buttonClass(varian, true)} ${className}`}>
      <Icon name="obrolan" />
      {label}
      <span className="sr-only"> lewat WhatsApp, terbuka di jendela baru</span>
    </a>
  )
}
