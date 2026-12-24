const dateFormat = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'UTC', day: '2-digit', month: 'short', year: 'numeric',
})
export const date = (day: string) => dateFormat.format(new Date(day)).toUpperCase()
export const amount = (ore: number) => (ore / 100).toLocaleString('en-US', {
  minimumFractionDigits: ore % 100 ? 2 : 0, maximumFractionDigits: 2,
})
export const money = (ore: number) => amount(ore) + ' DKK'
