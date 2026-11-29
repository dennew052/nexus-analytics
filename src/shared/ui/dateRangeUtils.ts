export type DateRangePreset = '7d' | '30d' | '90d' | '12m' | 'custom'

export interface DateRangeValue {
  preset: DateRangePreset
  from: string // ISO YYYY-MM-DD
  to: string   // ISO YYYY-MM-DD
}

export function getPresetDates(preset: Exclude<DateRangePreset, 'custom'>): { from: string; to: string } {
  const to = new Date()
  const from = new Date()
  switch (preset) {
    case '7d':
      from.setDate(to.getDate() - 7)
      break
    case '30d':
      from.setDate(to.getDate() - 30)
      break
    case '90d':
      from.setDate(to.getDate() - 90)
      break
    case '12m':
      from.setFullYear(to.getFullYear() - 1)
      break
  }
  return {
    from: from.toISOString().slice(0, 10),
    to: to.toISOString().slice(0, 10),
  }
}
