const MINUTE_MS = 60 * 1000
const HOUR_MS = 60 * MINUTE_MS
const DAY_MS = 24 * HOUR_MS

const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const

function formatAbsoluteDate(timestamp: number, now: Date): string {
  const date = new Date(timestamp)
  const label = `${MONTHS[date.getMonth()]} ${date.getDate()}`
  if (date.getFullYear() !== now.getFullYear()) {
    return `${label}, ${date.getFullYear()}`
  }
  return label
}

export function formatRelativeTime(timestamp: number, now = Date.now()): string {
  const diff = now - timestamp
  if (diff < MINUTE_MS) return 'Just now'
  if (diff < HOUR_MS) return `${Math.floor(diff / MINUTE_MS)}m ago`
  if (diff < DAY_MS) return `${Math.floor(diff / HOUR_MS)}h ago`
  if (diff < 2 * DAY_MS) return 'Yesterday'
  return formatAbsoluteDate(timestamp, new Date(now))
}
