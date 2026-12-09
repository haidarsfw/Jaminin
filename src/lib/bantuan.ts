// Isi Pertanyaan umum dan kontak tim Jaminin. Teks FAQ disetujui Haidar (docs/presentasi/keputusan-feedback.md, I8);
// ubah di dokumen itu dulu sebelum mengubahnya di sini.

export type Faq = { tanya: string; jawab: string }
export type PihakFaq = 'pembeli' | 'penjual'

export const FAQ: Record<PihakFaq, Faq[]> = {
  pembeli: [
    {
      tanya: 'Apa itu Jaminin?',
      jawab: 'Jaminin adalah aplikasi untuk memesan makanan dan minuman dari tenant kantin BINUS @Bekasi. Pilih jam ambil, bayar di muka, lalu ambil sendiri tanpa antre.',
    },
    { tanya: 'Siapa saja yang bisa pakai Jaminin?', jawab: 'Siapa saja yang membeli di kantin BINUS @Bekasi, termasuk mahasiswa, dosen, staf, dan tamu.' },
    { tanya: 'Bagaimana cara memesan?', jawab: 'Pilih menu, pilih jam ambil, bayar, lalu simpan kode ambilnya.' },
    {
      tanya: 'Jam ambil apa saja yang bisa dipilih?',
      jawab: 'Tiap 5 menit, untuk hari ini atau besok. Jam paling awal sudah dihitung dari lama menyiapkan menumu, jadi pesanan pasti sempat disiapkan.',
    },
    {
      tanya: 'Bisa bayar pakai apa saja?',
      jawab: 'QRIS, dompet digital (GoPay, OVO, DANA, ShopeePay), virtual account bank, kartu debit atau kredit, dan PayLater. Pembayaran dilakukan di muka, jadi belum bisa bayar tunai.',
    },
    {
      tanya: 'Ada biaya tambahan?',
      jawab: 'Ada biaya layanan Rp1.000 per pesanan. Kalau memilih Bungkus, ada juga biaya bungkus dari tenant, biasanya Rp1.000. Keduanya tampil di ringkasan sebelum kamu membayar, dan ikut dikembalikan kalau pesanan batal.',
    },
    {
      tanya: 'Apa arti tanda \u221210% di jam ambil?',
      jawab: 'Itu promo jam sepi dari tenant. Pilih jam ambil yang bertanda itu, dan potongannya langsung tampil di ringkasan sebelum kamu membayar. Menggeser jam ambil sesudah membayar tidak mengubah harga.',
    },
    {
      tanya: 'Bagaimana saya tahu pesanan sudah siap?',
      jawab: 'Jaminin memberi kabar saat penjual menandai pesananmu siap diambil. Statusnya juga terlihat di halaman Pesanan.',
    },
    { tanya: 'Bagaimana cara mengambil pesanan?', jawab: 'Datang ke tenant pada jam ambil, tunjukkan kode ambil ke penjual, lalu pesananmu diserahkan.' },
    { tanya: 'Bisakah pesanan dibatalkan?', jawab: 'Bisa, selama penjual belum mulai menyiapkan. Batalkan dari halaman pesanan, dan uangmu kembali penuh.' },
    {
      tanya: 'Bagaimana cara daftar jadi mitra?',
      jawab: 'Isi formulir Daftar jadi mitra di halaman Masuk. Tim Jaminin memeriksa pendaftaranmu, dan tenantmu tampil di Beranda setelah disetujui.',
    },
  ],
  penjual: [
    {
      tanya: 'Bagaimana pesanan masuk?',
      jawab: 'Pesanan yang sudah dibayar langsung muncul di papan Pesanan dengan bunyi. Pesanan otomatis diterima, tanpa perlu dikonfirmasi.',
    },
    { tanya: 'Pesanan mana yang disiapkan lebih dulu?', jawab: 'Papan Pesanan mengelompokkan pesanan per jam ambil. Siapkan mulai dari jam ambil yang paling dekat.' },
    { tanya: 'Bagaimana memberi tahu pembeli bahwa pesanan siap?', jawab: 'Ketuk Tandai siap. Pembeli langsung mendapat kabar.' },
    { tanya: 'Bagaimana menyerahkan pesanan?', jawab: 'Minta pembeli menunjukkan kode ambil. Di Serahkan kode, ketik kodenya atau pindai QR-nya dengan kamera, lalu serahkan pesanannya.' },
    {
      tanya: 'Bagaimana kalau menu habis?',
      jawab: 'Matikan menu itu di halaman Menu supaya tidak bisa dipesan. Kalau pesanan sudah terlanjur dibayar, tandai Habis di pesanan itu. Pembeli lalu memilih ganti menu, hapus menu, atau batal.',
    },
    {
      tanya: 'Bisakah toko tutup sementara?',
      jawab: 'Bisa, lewat Tutup sementara. Selama tutup, pembeli tidak bisa memesan. Pesanan yang sudah masuk tetap dikerjakan.',
    },
    { tanya: 'Bagaimana kalau kantin sedang ramai?', jawab: 'Tiap jam ambil hanya menerima 3 pesanan, jadi pesanan tidak menumpuk.' },
    {
      tanya: 'Bisakah pembeli membatalkan atau menggeser jam ambil?',
      jawab: 'Bisa, selama pesanan belum mulai disiapkan. Pesanan yang batal hilang dari papan. Jam ambil yang digeser langsung terlihat di pesanan.',
    },
    { tanya: 'Berapa potongan untuk penjual?', jawab: 'Rp1.000 per pesanan selesai. Pesanan yang batal tidak dipotong.' },
    {
      tanya: 'Bagaimana memasang promo jam sepi?',
      jawab: 'Buka Menu dan pengaturan, bagian Promo jam sepi. Pilih persen atau rupiah, besar potongan, jam mulai dan selesai, lalu nyalakan sakelarnya. Potongan ditanggung penjual dan hanya berlaku untuk pesanan baru.',
    },
    {
      tanya: 'Kapan uang penjualan diterima?',
      jawab: 'Setoran dihitung dari pesanan selesai tiap hari, lalu dikirim ke rekening penjual setelah hari itu berakhir. Rinciannya ada di Laporan, tab Harian. Di prototipe ini, pengirimannya masih simulasi.',
    },
    {
      tanya: 'Di mana melihat penjualan bulanan atau tahunan?',
      jawab: 'Di halaman Laporan. Pilih Harian, Bulanan, atau Tahunan untuk melihat penjualan, menu terlaris, potongan, dan uang yang diterima. Laporan bisa diunduh sebagai PDF atau Excel.',
    },
  ],
}

export const CATATAN_PROTOTIPE = 'Jaminin masih prototipe. Pembayaran dan uang kembali di sini simulasi, tanpa uang sungguhan.'

// WhatsApp tim Jaminin (nomor dari Haidar, I9).
export const WA_TAMPIL = '0878-3925-6171'
const WA_NOMOR = '6287839256171'

export function tautanWa(teks: string): string {
  return `https://wa.me/${WA_NOMOR}?text=${encodeURIComponent(teks)}`
}

export const WA_TANYA = 'Halo tim Jaminin, saya mau bertanya: '

export function waLapor(kode: string, tenant: string): string {
  return `Halo tim Jaminin, saya mau melaporkan masalah pesanan ${kode} di ${tenant}: `
}
