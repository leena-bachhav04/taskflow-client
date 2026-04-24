import { format, isToday, isTomorrow, isPast, parseISO } from 'date-fns'

export function formatDate(dateString) {
  if (!dateString) return null
  const date = typeof dateString === 'string' ? parseISO(dateString) : dateString

  if (isToday(date)) return 'Today'
  if (isTomorrow(date)) return 'Tomorrow'

  return format(date, 'MMM d, yyyy')
}

export function isOverdue(dateString) {
  if (!dateString) return false
  const date = typeof dateString === 'string' ? parseISO(dateString) : dateString
  return isPast(date) && !isToday(date)
}

export function getInitials(name) {
  if (!name) return '?'
  return name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

export function truncate(str, length = 100) {
  if (!str) return ''
  if (str.length <= length) return str
  return str.slice(0, length) + '...'
}