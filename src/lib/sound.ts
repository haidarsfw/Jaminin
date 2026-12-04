// Bunyi pesanan baru dibuat dengan Web Audio. Browser hanya mengizinkan bunyi setelah ada ketukan,
// jadi suara dinyalakan pada ketukan pertama di mana pun dalam aplikasi.
let audio: AudioContext | null = null

function unlock(): void {
  try {
    audio = audio ?? new AudioContext()
    // Firefox menolak resume() kalau halaman ditinggal sebelum selesai; penolakan itu wajar dan tidak perlu dicatat.
    if (audio.state !== 'running') audio.resume().catch(() => undefined)
  } catch {
    audio = null
  }
}

if (typeof window !== 'undefined') {
  window.addEventListener('pointerdown', unlock, { passive: true })
  window.addEventListener('keydown', unlock)
}

export function audioReady(): boolean {
  return !!audio && audio.state === 'running'
}

export function beep(): void {
  // HP Android ikut bergetar (PRD J03). iPhone tidak mendukung getar dari web.
  // Browser menolak getar sebelum pengguna pernah mengetuk halaman.
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator && navigator.userActivation?.hasBeenActive) navigator.vibrate([180, 80, 180])
  if (!audio || audio.state !== 'running') return
  const now = audio.currentTime
  for (const [offset, freq] of [
    [0, 880],
    [0.25, 1175],
  ] as const) {
    const osc = audio.createOscillator()
    const gain = audio.createGain()
    osc.type = 'sine'
    osc.frequency.value = freq
    gain.gain.setValueAtTime(0.0001, now + offset)
    gain.gain.exponentialRampToValueAtTime(0.4, now + offset + 0.02)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.2)
    osc.connect(gain).connect(audio.destination)
    osc.start(now + offset)
    osc.stop(now + offset + 0.22)
  }
  if ('vibrate' in navigator) navigator.vibrate([200, 100, 200])
}
