import { DemoError } from '@/demo/rules'

export const MESSAGES: Record<string, string> = {
  unpaid_order_exists: 'Masih ada pesanan yang menunggu bayar. Selesaikan atau batalkan dulu.',
  tenant_unavailable: 'Tenant ini sedang tidak menerima pesanan.',
  tenant_paused: 'Tenant ini sedang tutup sementara. Coba lagi nanti atau pilih tenant lain.',
  cart_empty: 'Keranjang masih kosong.',
  pickup_name_required: 'Isi nama pengambil.',
  note_too_long: 'Catatan maksimal 200 karakter.',
  item_unavailable: 'Ada menu yang sudah tidak dijual.',
  item_sold_out: 'Ada menu yang habis. Hapus dari keranjang dulu.',
  invalid_quantity: 'Paling banyak 10 porsi untuk tiap menu.',
  invalid_option: 'Pilihan menu tidak sesuai.',
  invalid_option_count: 'Lengkapi pilihan menu dulu.',
  slot_required: 'Pilih jam ambil dulu.',
  slot_closed: 'Jam itu di luar jam buka. Pilih jam lain.',
  slot_too_soon: 'Jam itu sudah terlalu dekat. Pilih jam berikutnya.',
  slot_full: 'Kuota jam itu baru saja penuh. Pilih jam lain.',
  order_not_found: 'Pesanan tidak ditemukan.',
  order_not_payable: 'Pesanan ini sudah tidak bisa dibayar.',
  payment_expired: 'Waktu bayar sudah habis, jadi pesanan dibatalkan. Silakan pesan lagi.',
  cannot_cancel: 'Pesanan sedang disiapkan, jadi belum bisa dibatalkan. Kalau belum siap saat jam ambil, kamu boleh membatalkan.',
  not_ready_yet: 'Pesanan belum mulai disiapkan.',
  not_pickup_day: 'Pesanan ini untuk hari lain. Tahapnya bisa diubah di hari ambil.',
  invalid_transition: 'Tahap pesanan ini sudah berubah. Lihat lagi statusnya.',
  wrong_pickup_code: 'Kode ambil tidak cocok. Cek lagi kode di HP pembeli.',
  already_reviewed: 'Pendaftaran ini sudah diputuskan.',
  reason_required: 'Tulis alasan penolakan.',
  cannot_reschedule: 'Jam ambil hanya bisa digeser sekali, sebelum penjual mulai menyiapkan.',
  same_slot: 'Itu jam ambil yang sekarang. Pilih jam lain.',
  invalid_setting: 'Nilai itu di luar batas yang diizinkan.',
  reminder_passed: 'Waktu pengingat itu sudah lewat. Pilih yang lebih dekat ke jam ambil.',
  waiting_buyer_choice: 'Ada menu habis yang masih menunggu pilihan pembeli. Tunggu pilihannya dulu.',
  nothing_to_resolve: 'Menu ini sudah diselesaikan.',
  invalid_replacement: 'Menu pengganti harus tersedia dan harganya sama atau lebih murah.',
  story_required: 'Ceritakan masalahnya dulu.',
  chat_empty: 'Tulis pesannya dulu.',
  chat_too_long: 'Pesan maksimal 200 karakter.',
  chat_closed: 'Chat hanya bisa dipakai selama pesanan berjalan.',
  story_too_long: 'Cerita maksimal 500 karakter.',
  report_not_found: 'Laporan tidak ditemukan.',
  invalid_price: 'Harga harus Rp1.000 sampai Rp500.000, kelipatan Rp500.',
  invalid_name: 'Nama harus 2 sampai 40 huruf.',
  invalid_phone: 'Nomor HP harus diawali 08 atau 62, 10 sampai 14 angka.',
  tenant_name_taken: 'Nama tenant itu sudah dipakai. Pilih nama lain.',
  invalid_method: 'Metode bayar itu tidak tersedia. Pilih metode lain.',
  invalid_card: 'Data kartu tidak valid. Periksa lagi.',
  card_limit: 'Kartu tersimpan paling banyak 5. Hapus salah satu dulu.',
  card_declined: 'Kartu ditolak bank (simulasi). Tidak ada uang yang terpotong. Coba kartu lain atau ganti metode.',
  invalid_amount: 'Jumlah uang kembali harus antara Rp1 dan sisa yang sudah dibayar.',
}

export function errorMessage(error: unknown): string {
  const code = error instanceof DemoError ? error.code : ''
  return MESSAGES[code] ?? 'Ada yang tidak beres. Coba lagi.'
}

export function errorCode(error: unknown): string {
  return error instanceof DemoError ? error.code : 'unknown'
}
