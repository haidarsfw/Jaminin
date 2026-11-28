import type { Notice } from '@/demo/types'

// Kabar sistem lewat service worker. Tanpa server push, kabar hanya muncul selama Jaminin masih terbuka di latar,
// misalnya saat pembeli pindah ke aplikasi lain. Di iPhone dan iPad, Jaminin harus dipasang ke layar utama dulu.
export function notificationsSupported(): boolean {
  return typeof window !== 'undefined' && 'Notification' in window && 'serviceWorker' in navigator
}

export function notificationPermission(): NotificationPermission | 'tidak_didukung' {
  return notificationsSupported() ? Notification.permission : 'tidak_didukung'
}

export async function enableNotifications(): Promise<NotificationPermission | 'tidak_didukung'> {
  if (!notificationsSupported()) return 'tidak_didukung'
  return Notification.requestPermission()
}

export async function showSystemNotice(notice: Notice): Promise<void> {
  if (!notificationsSupported() || Notification.permission !== 'granted') return
  const reg = await navigator.serviceWorker.getRegistration()
  await reg?.showNotification(notice.title, { body: notice.body, tag: notice.id, icon: '/icons/icon-192.png', badge: '/icons/favicon-64.png', data: { url: notice.url } })
}
