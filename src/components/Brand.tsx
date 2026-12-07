// Logo sementara Jaminin, konsep A "Piring jam": piring dilihat dari atas, jarum jamnya garpu dan sendok yang
// menunjuk jam ambil. Tulisannya "jaminin" huruf kecil, Plus Jakarta Sans ExtraBold (keputusan Haidar).

// `putar` dipakai di layar memuat: garpu (jarum menit) dan sendok (jarum jam) berputar di poros piring.
export function LogoMark({ size = 32, tone = 'kuning', putar = false }: { size?: number; tone?: 'kuning' | 'biru'; putar?: boolean }) {
  const plate = tone === 'kuning' ? 'var(--c-kuning)' : 'var(--c-brand)'
  const ink = tone === 'kuning' ? 'var(--c-on-kuning)' : 'var(--c-kuning)'
  // Ukuran px sampai laptop, lalu ikut membesar bersama huruf akar di monitor besar (18 px = ukuran asli).
  const dim = `max(${size}px, ${size / 18}rem)`
  return (
    <svg width={size} height={size} style={{ width: dim, height: dim }} viewBox="0 0 56 56" aria-hidden="true" focusable="false" className={`shrink-0 ${putar ? 'logo-memuat' : ''}`}>
      <circle cx="28" cy="28" r="26" fill={plate} />
      <circle cx="28" cy="28" r="19" fill="none" stroke={ink} strokeOpacity=".35" strokeWidth="2" />
      <path className="jarum-menit" d="M28 30V15M24.5 9v6.5h7V9M28 9v6.5" fill="none" stroke={ink} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <g className="jarum-jam">
        <path d="M28 30l8.5-7" stroke={ink} strokeWidth="3" strokeLinecap="round" />
        <ellipse cx="39.2" cy="20.6" rx="3.2" ry="4.6" transform="rotate(50 39.2 20.6)" fill={ink} />
      </g>
      <circle cx="28" cy="30" r="2.8" fill={ink} />
    </svg>
  )
}

export function Wordmark({ className = '' }: { className?: string }) {
  return <span className={`font-extrabold tracking-[-0.035em] lowercase ${className}`}>jaminin</span>
}

export function Logo({ size = 28, tone = 'kuning', className = '' }: { size?: number; tone?: 'kuning' | 'biru'; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <LogoMark size={size} tone={tone} />
      <Wordmark className="text-[1.375rem] leading-none" />
    </span>
  )
}
