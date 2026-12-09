import type { ReactNode, SVGProps } from 'react'

// Ikon khusus Jaminin: kisi 24 px, garis 2 px dengan ujung membulat. Ikon navigasi punya keadaan aktif:
// bidangnya kuning dengan garis biru tua, sama di tema terang dan gelap. Ikon hanya penanda; nama tombol
// dan tautan tetap dari teksnya, jadi semua ikon disembunyikan dari pembaca layar.

type Draw = (fill: string) => ReactNode

const FILL = 'var(--c-kuning)'

const ICONS = {
  beranda: (f) => (
    <>
      <path d="M4 11 12 4.6 20 11v8.2a1.8 1.8 0 0 1-1.8 1.8H5.8A1.8 1.8 0 0 1 4 19.2z" fill={f} />
      <circle cx="12" cy="14.6" r="3.2" />
      <path d="M12 13v1.8l1.2.8" />
    </>
  ),
  pesanan: (f) => (
    <>
      <path d="M5.2 8.4h13.6l-.9 11.2a1.6 1.6 0 0 1-1.6 1.4H7.7a1.6 1.6 0 0 1-1.6-1.4z" fill={f} />
      <path d="M9 8.4V7a3 3 0 0 1 6 0v1.4M9.4 14.2h5.2M9.4 17.2h3.2" />
    </>
  ),
  // Keranjang belanja anyaman, sengaja berbeda dari tas di ikon Pesanan.
  keranjang: (f) => (
    <>
      <path d="M5.2 10.5h13.6l-1.4 8a2 2 0 0 1-2 1.7H8.6a2 2 0 0 1-2-1.7z" fill={f} />
      <path d="M3.8 10.5h16.4M8.6 10.5l2.6-5.6M15.4 10.5l-2.6-5.6M10.2 14v3M13.8 14v3" />
    </>
  ),
  notifikasi: (f) => (
    <>
      <path d="M6.2 16.8V11a5.8 5.8 0 0 1 11.6 0v5.8l1.4 1.6H4.8z" fill={f} />
      <path d="M10.2 20.6a2 2 0 0 0 3.6 0" />
    </>
  ),
  akun: (f) => (
    <>
      <rect x="4" y="4" width="16" height="16" rx="5.5" fill={f} />
      <circle cx="12" cy="10.4" r="2.6" />
      <path d="M7.8 17.4c.9-1.8 2.4-2.7 4.2-2.7s3.3.9 4.2 2.7" />
    </>
  ),
  papan: (f) => (
    <>
      <rect x="4" y="4.5" width="16" height="16" rx="3" fill={f} />
      <path d="M9 3v3M15 3v3M8 11h8M8 15h5" />
    </>
  ),
  menu: (f) => (
    <>
      <circle cx="13.5" cy="12.5" r="6.5" fill={f} />
      <circle cx="13.5" cy="12.5" r="3.2" />
      <path d="M4.5 3.5v5.2M3 3.5v3.4a1.5 1.5 0 0 0 3 0V3.5M4.5 8.7v11.8" />
    </>
  ),
  setoran: (f) => (
    <>
      <path d="M4 8.5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z" fill={f} />
      <path d="M5 6.8 15.3 3.9a1.3 1.3 0 0 1 1.7 1.2v1.4M15.5 13h4.5" />
    </>
  ),
  ringkasan: (f) => (
    <>
      <rect x="3.5" y="3.5" width="17" height="17" rx="4" fill={f} />
      <path d="M8 16.5v-3.5M12 16.5V8M16 16.5v-6" />
    </>
  ),
  toko: (f) => (
    <>
      <path d="M5.5 10.5V19a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1v-8.5" fill={f} />
      <path d="M4 9.6 5.3 5h13.4L20 9.6a2.7 2.7 0 0 1-5.3.4 2.7 2.7 0 0 1-5.4 0A2.7 2.7 0 0 1 4 9.6z" />
      <path d="M10 20v-4.4h4V20" />
    </>
  ),
  laporan: (f) => (
    <>
      <path d="M4.5 6.5a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H11l-4.5 3.5v-3.5h0a2 2 0 0 1-2-2z" fill={f} />
      <path d="M8.5 9h7M8.5 12h4.5" />
    </>
  ),
  cari: () => (
    <>
      <circle cx="10.5" cy="10.5" r="6" />
      <path d="m15 15 5 5" />
    </>
  ),
  kembali: () => <path d="M19 12H5M11 6l-6 6 6 6" />,
  tutup: () => <path d="M6 6l12 12M18 6 6 18" />,
  tambah: () => <path d="M12 5v14M5 12h14" />,
  kurang: () => <path d="M5 12h14" />,
  centang: () => <path d="M5 12.5l4.5 4.5L19 7.5" />,
  selesai: (f) => (
    <>
      <circle cx="12" cy="12" r="8.5" fill={f} />
      <path d="M8.2 12.3l2.6 2.6 5-5.2" />
    </>
  ),
  batal: (f) => (
    <>
      <circle cx="12" cy="12" r="8.5" fill={f} />
      <path d="M9.2 9.2l5.6 5.6M14.8 9.2l-5.6 5.6" />
    </>
  ),
  jam: (f) => (
    <>
      <circle cx="12" cy="12" r="8.5" fill={f} />
      <path d="M12 7.5V12l3 2" />
    </>
  ),
  info: () => (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 11v5M12 7.8v.1" />
    </>
  ),
  peringatan: () => (
    <>
      <path d="M10.3 4.3a2 2 0 0 1 3.4 0l7 12.2a2 2 0 0 1-1.7 3H5a2 2 0 0 1-1.7-3z" />
      <path d="M12 9.5v4M12 16.6v.1" />
    </>
  ),
  qr: () => (
    <>
      <rect x="4" y="4" width="6" height="6" rx="1.2" />
      <rect x="14" y="4" width="6" height="6" rx="1.2" />
      <rect x="4" y="14" width="6" height="6" rx="1.2" />
      <path d="M14 14h2.5v2.5M20 14v.1M14 20h.1M17.5 20H20v-3" />
    </>
  ),
  bayar: (f) => (
    <>
      <rect x="3.5" y="6" width="17" height="12" rx="2.5" fill={f} />
      <path d="M3.5 10h17M7 14.5h3" />
    </>
  ),
  bank: (f) => (
    <>
      <path d="M3.8 9.4 12 4.4l8.2 5z" fill={f} />
      <path d="M6 9.4v7.8M10 9.4v7.8M14 9.4v7.8M18 9.4v7.8M3.8 20h16.4" />
    </>
  ),
  kalender: (f) => (
    <>
      <rect x="4" y="5.5" width="16" height="14.5" rx="2.6" fill={f} />
      <path d="M4 10.2h16M8.5 3.6v3.8M15.5 3.6v3.8M8.4 14.4h2.2M13.4 14.4h2.2" />
    </>
  ),
  masak: (f) => (
    <>
      <path d="M4.5 11h15v4.5a4.5 4.5 0 0 1-4.5 4.5H9a4.5 4.5 0 0 1-4.5-4.5z" fill={f} />
      <path d="M2.5 11h19M9 4.5c-.6.8-.6 1.7 0 2.5M12 3.5c-.6.8-.6 1.7 0 2.5M15 4.5c-.6.8-.6 1.7 0 2.5" />
    </>
  ),
  serahkan: (f) => (
    <>
      <path d="M6 9.5h9l-.7 9a1.6 1.6 0 0 1-1.6 1.5H8.3a1.6 1.6 0 0 1-1.6-1.5z" fill={f} />
      <path d="M8.5 9.5V8a2 2 0 0 1 4 0v1.5M15 6.5h5V11.5M20 6.5l-4.5 4.5" />
    </>
  ),
  bagikan: () => (
    <>
      <path d="M12 15V4M8 7.5 12 4l4 3.5" />
      <path d="M8 11H6.5A1.5 1.5 0 0 0 5 12.5v6A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5v-6a1.5 1.5 0 0 0-1.5-1.5H16" />
    </>
  ),
  alat: () => (
    <>
      <path d="M6.5 3v5.5a2.5 2.5 0 0 0 5 0V3M9 3v5M9 11v10" />
      <path d="M16.5 21v-9M16.5 12c-1.7 0-3-1.9-3-4.5S14.8 3 16.5 3s3 1.9 3 4.5-1.3 4.5-3 4.5z" />
    </>
  ),
  geser: () => (
    <>
      <rect x="4" y="5.5" width="16" height="14.5" rx="2.5" />
      <path d="M8 3.5v3.5M16 3.5v3.5M4 10h16M9.5 15h5M12.5 13l2 2-2 2" />
    </>
  ),
  keluar: () => <path d="M10 4H6.5A2.5 2.5 0 0 0 4 6.5v11A2.5 2.5 0 0 0 6.5 20H10M14 8l4 4-4 4M18 12H9" />,
  ulang: () => (
    <>
      <path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3L4.5 9" />
      <path d="M4.5 4.5V9H9" />
    </>
  ),
  bawah: () => <path d="M6 9.5l6 6 6-6" />,
  // Tiga garis memendek, untuk tombol Urutkan.
  urutkan: () => <path d="M4 7h16M7 12h10M10 17h4" />,
  kanan: () => <path d="M9.5 6l6 6-6 6" />,
  // Panah ke luar dan ke dalam, untuk memperbesar lembar Tanya Jaminin di HP menjadi satu layar dan mengecilkannya lagi.
  perbesar: () => <path d="M14 4.5h5.5V10M19.5 4.5l-6 6M10 19.5H4.5V14M4.5 19.5l6-6" />,
  perkecil: () => <path d="M19.5 4.5l-6 6M13.5 5v5.5H19M4.5 19.5l6-6M10.5 19v-5.5H5" />,
  samping: () => (
    <>
      <rect x="3.5" y="4.5" width="17" height="15" rx="3.5" />
      <path d="M9.5 4.5v15" />
    </>
  ),
  // Pengeras suara, untuk Efek suara; lonceng berdering tetap untuk kabar pesanan.
  suara: (f) => (
    <>
      <path d="M4 9.4h3.4L12 5.6v12.8l-4.6-3.8H4z" fill={f} />
      <path d="M15.6 9.2a4 4 0 0 1 0 5.6M18.4 6.6a7.6 7.6 0 0 1 0 10.8" />
    </>
  ),
  bunyi: (f) => (
    <>
      <path d="M6.2 16V11a5.8 5.8 0 0 1 11.6 0v5l1.4 1.6H4.8z" fill={f} />
      <path d="M10.2 20.6a2 2 0 0 0 3.6 0M3 7a8 8 0 0 1 2.4-3.4M21 7a8 8 0 0 0-2.4-3.4" />
    </>
  ),
  pembeli: (f) => (
    <>
      <path d="M5.2 8.4h13.6l-.9 11.2a1.6 1.6 0 0 1-1.6 1.4H7.7a1.6 1.6 0 0 1-1.6-1.4z" fill={f} />
      <path d="M9 8.4V7a3 3 0 0 1 6 0v1.4" />
    </>
  ),
  tim: (f) => (
    <>
      <circle cx="9" cy="8.5" r="3" fill={f} />
      <path d="M3.5 19c.8-3 3-4.5 5.5-4.5s4.7 1.5 5.5 4.5M16 5.8a3 3 0 0 1 0 5.6M17.5 14.7c1.6.6 2.6 2 3 4.3" />
    </>
  ),
  unduh: () => <path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 19.5h14" />,
  hapus: () => <path d="M5 7h14M10 4h4M7 7l.8 11.2A2 2 0 0 0 9.8 20h4.4a2 2 0 0 0 2-1.8L17 7M10.5 11v5M13.5 11v5" />,
  lokasi: () => (
    <>
      <path d="M12 21s6.5-5.6 6.5-11a6.5 6.5 0 0 0-13 0c0 5.4 6.5 11 6.5 11z" />
      <circle cx="12" cy="10" r="2.4" />
    </>
  ),
  matahari: () => (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4" />
    </>
  ),
  bulan: () => <path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" />,
  kirim: () => <path d="M4.5 11.6 19.2 4.8 15.6 19.4l-3.9-5.6zM11.7 13.8l7.5-9" />,
  tanya: () => (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M9.7 9.6a2.4 2.4 0 0 1 4.7.7c0 1.6-2.4 2-2.4 3.6M12 16.9v.1" />
    </>
  ),
  // Dua gelembung bertumpuk untuk obrolan (WhatsApp tim, chat pesanan), beda dari gelembung tunggal Laporan.
  obrolan: (f) => (
    <>
      <path d="M3.8 6.6a2.2 2.2 0 0 1 2.2-2.2h8.6a2.2 2.2 0 0 1 2.2 2.2v5.2a2.2 2.2 0 0 1-2.2 2.2H9.4l-3.6 3v-3a2.2 2.2 0 0 1-2-2.2z" fill={f} />
      <path d="M16.8 8.6h1.2a2.2 2.2 0 0 1 2.2 2.2v5a2.2 2.2 0 0 1-2 2.2v2.6l-3.2-2.6h-3.4a2.2 2.2 0 0 1-2-1.3" />
    </>
  ),
} satisfies Record<string, Draw>

export type IconName = keyof typeof ICONS

// Ukuran ikon dalam rem (size dibagi 16), supaya ikon ikut membesar bersama huruf di iPad dan laptop.
export function Icon({ name, size = 20, active = false, className = '', style, ...rest }: { name: IconName; size?: number; active?: boolean } & Omit<SVGProps<SVGSVGElement>, 'name'>) {
  return (
    <svg
      width={size}
      height={size}
      style={{ width: `${size / 16}rem`, height: `${size / 16}rem`, ...style }}
      viewBox="0 0 24 24"
      fill="none"
      stroke={active ? 'var(--c-on-kuning)' : 'currentColor'}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={`shrink-0 ${className}`}
      {...rest}
    >
      {ICONS[name](active ? FILL : 'none')}
    </svg>
  )
}
