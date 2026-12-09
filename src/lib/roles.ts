import type { Role } from '@/demo/types'

export const ACCOUNTS: { id: Role; name: string; description: string }[] = [
  { id: 'pembeli', name: 'Pembeli', description: 'Pesan menu, pilih jam ambil, bayar, lalu ambil dengan kode.' },
  { id: 'penjual', name: 'Penjual', description: 'Terima pesanan, siapkan per jam ambil, serahkan dengan kode.' },
  { id: 'tim', name: 'Tim Jaminin', description: 'Pantau pesanan dan setujui penjual baru.' },
]

export function homeOf(role: Role): '/' | '/penjual' | '/tim' {
  return role === 'pembeli' ? '/' : role === 'penjual' ? '/penjual' : '/tim'
}

// Halaman bersama (notifikasi, akun) mengikuti akun yang sedang dipakai.
export function routeRole(pathname: string): Role | null {
  if (pathname.startsWith('/penjual')) return 'penjual'
  if (pathname.startsWith('/tim')) return 'tim'
  if (pathname === '/notifikasi' || pathname === '/akun' || pathname === '/masuk' || pathname === '/bantuan' || pathname === '/daftar-mitra') return null
  return 'pembeli'
}
