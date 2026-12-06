// Terasa seperti aplikasi, bukan halaman web (permintaan Haidar): tidak bisa dicubit untuk zoom, tidak ada menu klik
// kanan atau menu tahan lama, kecuali di kolom isian yang memang perlu menyalin dan menempel.
const bolehMenu = (target: EventTarget | null) => target instanceof Element && !!target.closest('input, textarea, [contenteditable="true"]')

export function kunciGestur() {
  document.addEventListener('contextmenu', (e) => {
    if (!bolehMenu(e.target)) e.preventDefault()
  })
  // Safari (iPhone, iPad, dan trackpad Mac) mengabaikan user-scalable=no; cubitan datang sebagai gesturestart.
  document.addEventListener('gesturestart', (e) => e.preventDefault())
  // Chrome dan Edge di laptop mengirim cubitan trackpad dan Ctrl + roda tetikus sebagai wheel dengan ctrlKey.
  window.addEventListener(
    'wheel',
    (e) => {
      if (e.ctrlKey) e.preventDefault()
    },
    { passive: false },
  )
}
