export const firstDay = '1950-01-01'
export const lastDay = '2050-12-31'

// Dates are ISO calendar days. Never use local time or the system clock.
export function nextDay(day: string): string {
  if (day >= lastDay) return lastDay
  const date = new Date(day + 'T00:00:00Z')
  date.setUTCDate(date.getUTCDate() + 1)
  return date.toISOString().slice(0, 10)
}
