// Ruas bilah langkah pesanan, dipakai di Beranda, daftar Pesanan, dan detail pesanan supaya ketiganya sama.
export type KeadaanRuas = 'selesai' | 'berjalan' | 'nanti'

export function Ruas({ keadaan, className = '' }: { keadaan: KeadaanRuas; className?: string }) {
  return <span aria-hidden="true" data-keadaan={keadaan} className={`ruas ${className}`} />
}

// Ruas sampai langkah sekarang sudah selesai. Ruas langkah berikutnya diberi kilau selama pesanan masih berjalan.
export function keadaanRuas(i: number, langkah: number, berjalan: boolean): KeadaanRuas {
  if (i <= langkah) return 'selesai'
  return berjalan && i === langkah + 1 ? 'berjalan' : 'nanti'
}

export function BilahLangkah({ langkah, className = '' }: { langkah: number; className?: string }) {
  return (
    <span className={`grid grid-cols-4 gap-1.5 ${className}`} aria-hidden="true">
      {[0, 1, 2, 3].map((i) => (
        <Ruas key={i} keadaan={keadaanRuas(i, langkah, true)} />
      ))}
    </span>
  )
}
