// 学習の通知。サーバーを持たないため、アプリを開いている間の通知と、
// カレンダーに登録する毎日のリマインダー（.ics）の2つを用意する。

export const notifySupported = typeof window !== 'undefined' && 'Notification' in window

export async function requestNotify(): Promise<NotificationPermission> {
  if (!notifySupported) return 'denied'
  return Notification.requestPermission()
}

export async function showNotify(title: string, body: string) {
  if (!notifySupported || Notification.permission !== 'granted') return
  const reg = await navigator.serviceWorker?.getRegistration()
  if (reg) reg.showNotification(title, { body, icon: './pwa-192.png', tag: 'study-reminder' })
  else new Notification(title, { body })
}

/** 今日の指定時刻に一度だけ確認し、ノルマ未達なら通知する。戻り値で解除 */
export function scheduleToday(time: string, shouldNotify: () => Promise<string | null>): () => void {
  const [h, m] = time.split(':').map(Number)
  const at = new Date()
  at.setHours(h, m, 0, 0)
  const ms = at.getTime() - Date.now()
  if (ms <= 0) return () => {}
  const id = window.setTimeout(async () => {
    const msg = await shouldNotify()
    if (msg) showNotify('スキマ学習', msg)
  }, ms)
  return () => window.clearTimeout(id)
}

export function downloadIcs(time: string) {
  const [h, m] = time.split(':')
  const d = new Date()
  const ymd = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`
  const url = location.href.split('#')[0]
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//sukima-study//JP',
    'BEGIN:VEVENT',
    `UID:sukima-study-daily-${ymd}@local`,
    `DTSTAMP:${ymd}T000000`,
    `DTSTART:${ymd}T${h}${m}00`,
    'DURATION:PT15M',
    'RRULE:FREQ=DAILY',
    'SUMMARY:スキマ学習（データ・AI／TOEIC）',
    `DESCRIPTION:今日の学習をしましょう。${url}`,
    'BEGIN:VALARM',
    'TRIGGER:PT0M',
    'ACTION:DISPLAY',
    'DESCRIPTION:スキマ学習の時間です',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n')
  const blob = new Blob([ics], { type: 'text/calendar' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = 'sukima-study-reminder.ics'
  a.click()
  URL.revokeObjectURL(a.href)
}
