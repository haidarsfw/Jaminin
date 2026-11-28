export function rupiah(amount: number): string {
  return 'Rp' + Math.round(amount).toLocaleString('id-ID')
}

export function orderNo(n: number | null | undefined): string {
  return n ? `#${String(n).padStart(3, '0')}` : ''
}
