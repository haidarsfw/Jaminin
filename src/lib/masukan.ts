// Garis fokus hanya untuk papan ketik. Sentuhan dan klik menandai html[data-masukan="tunjuk"], sedangkan tombol
// navigasi papan ketik menandai "ketik", jadi tombol yang diketuk tidak pernah memunculkan garis tepi.
const NAVIGASI = new Set(['Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Home', 'End', 'PageUp', 'PageDown', 'Enter', ' ', 'Escape'])

function tandai(jenis: 'tunjuk' | 'ketik') {
  const root = document.documentElement
  if (root.dataset.masukan !== jenis) root.dataset.masukan = jenis
}

export function pantauMasukan(): void {
  tandai('tunjuk')
  // Safari iPhone hanya menerapkan :active (efek tekan kartu dan tombol) kalau ada pendengar touchstart.
  document.addEventListener('touchstart', () => {}, { passive: true })
  window.addEventListener('pointerdown', () => tandai('tunjuk'), { capture: true, passive: true })
  window.addEventListener(
    'keydown',
    (e) => {
      if (NAVIGASI.has(e.key) && !e.metaKey && !e.ctrlKey && !e.altKey) tandai('ketik')
    },
    { capture: true },
  )
}
