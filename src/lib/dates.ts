import type { DateRange, TripConfig } from '@/types'

export const DAY_MS = 24 * 60 * 60 * 1000

/** парсит `YYYY-MM-DD` в UTC-полночь, чтобы не зависеть от часового пояса */
export function parseISODate(value: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null
  const date = new Date(`${value}T00:00:00Z`)
  if (Number.isNaN(date.getTime())) return null
  // Date молча нормализует "2026-02-31" в март, поэтому сверяем обратное преобразование
  if (date.toISOString().slice(0, 10) !== value) return null
  return date
}

export function isValidISODate(value: string): boolean {
  return parseISODate(value) !== null
}

export function formatISO(date: Date): string {
  return date.toISOString().slice(0, 10)
}

/** ночи между датами; 0 для некорректного или неположительного интервала */
export function nightsBetween(startDate: string, endDate: string): number {
  const start = parseISODate(startDate)
  const end = parseISODate(endDate)
  if (!start || !end) return 0
  const diff = Math.round((end.getTime() - start.getTime()) / DAY_MS)
  return diff > 0 ? diff : 0
}

/** число дней поездки, включая заезд и выезд */
export function daysBetween(startDate: string, endDate: string): number {
  const nights = nightsBetween(startDate, endDate)
  return nights > 0 ? nights + 1 : 0
}

/** попадает ли дата в одно из окон доступности */
export function rangeContains(allowed: DateRange[], date: string): boolean {
  const target = parseISODate(date)
  if (!target) return false
  return allowed.some((range) => {
    const from = parseISODate(range.from)
    const to = parseISODate(range.to)
    if (!from || !to) return false
    return target >= from && target <= to
  })
}

/** покрывает ли одно окно доступности весь период поездки */
export function rangeCovers(allowed: DateRange[], startDate: string, endDate: string): boolean {
  const start = parseISODate(startDate)
  const end = parseISODate(endDate)
  if (!start || !end || end <= start) return false
  return allowed.some((range) => {
    const from = parseISODate(range.from)
    const to = parseISODate(range.to)
    if (!from || !to) return false
    return from <= start && to >= end
  })
}

export function todayISO(): string {
  const now = new Date()
  // локальная дата пользователя, а не UTC
  const offset = now.getTimezoneOffset() * 60 * 1000
  return formatISO(new Date(now.getTime() - offset))
}

export function addDays(iso: string, days: number): string {
  const date = parseISODate(iso)
  if (!date) return iso
  return formatISO(new Date(date.getTime() + days * DAY_MS))
}

const MONTHS_GENITIVE = [
  'января',
  'февраля',
  'марта',
  'апреля',
  'мая',
  'июня',
  'июля',
  'августа',
  'сентября',
  'октября',
  'ноября',
  'декабря',
]

/** `2026-12-20` → `20 декабря` */
export function formatDayMonth(iso: string): string {
  const date = parseISODate(iso)
  if (!date) return iso
  return `${date.getUTCDate()} ${MONTHS_GENITIVE[date.getUTCMonth()]}`
}

/** `2026-12-20` → `20 декабря 2026` */
export function formatFullDate(iso: string): string {
  const date = parseISODate(iso)
  if (!date) return iso
  return `${date.getUTCDate()} ${MONTHS_GENITIVE[date.getUTCMonth()]} ${date.getUTCFullYear()}`
}

// плюрализация русского существительного по числу
export function pluralize(count: number, one: string, few: string, many: string): string {
  const mod10 = count % 10
  const mod100 = count % 100
  if (mod10 === 1 && mod100 !== 11) return one
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few
  return many
}

export function nightsLabel(count: number): string {
  return `${count} ${pluralize(count, 'ночь', 'ночи', 'ночей')}`
}

export function guestsLabel(count: number): string {
  return `${count} ${pluralize(count, 'гость', 'гостя', 'гостей')}`
}

export function formatPrice(value: number): string {
  return `${Math.round(value).toLocaleString('ru-RU').replace(/\u00a0/g, ' ')} ₽`
}

/** ночи в текущей конфигурации, 0 если даты неполные */
export function configNights(config: TripConfig): number {
  return nightsBetween(config.startDate, config.endDate)
}
