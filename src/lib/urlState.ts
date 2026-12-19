import type { CategoryKey, DestinationId, TripConfig } from '@/types'
import { getDestination } from '@/data/destinations'
import { departureCities } from '@/data/destinations'
import { getFlight } from '@/data/transports'
import { getHotel, getMealPlan, getRoomType } from '@/data/hotels'
import { extraServices } from '@/data/extras'
import { createEmptyConfig, sanitizeConfig } from './compatibility'
import { isValidISODate, nightsBetween, todayISO } from './dates'

export interface DecodeResult {
  config: TripConfig
  /** что не удалось восстановить из ссылки */
  warnings: string[]
  /** была ли в ссылке хоть какая-то конфигурация */
  hasConfig: boolean
}

const PARAM_KEYS = [
  'd',
  'from',
  'to',
  'c',
  'g',
  'b',
  'fl',
  'h',
  'r',
  'm',
  'ex',
] as const

export function encodeConfigToQuery(config: TripConfig): string {
  const params = new URLSearchParams()
  if (config.destinationId) params.set('d', config.destinationId)
  if (config.startDate) params.set('from', config.startDate)
  if (config.endDate) params.set('to', config.endDate)
  if (config.departureCityId) params.set('c', config.departureCityId)
  params.set('g', String(config.guests))
  if (config.budget !== null) params.set('b', String(config.budget))
  if (config.flightId) params.set('fl', config.flightId)
  if (config.hotelId) params.set('h', config.hotelId)
  if (config.roomTypeId) params.set('r', config.roomTypeId)
  if (config.mealPlanId) params.set('m', config.mealPlanId)
  if (config.extraIds.length) params.set('ex', config.extraIds.join(','))
  return params.toString()
}

export function buildShareUrl(config: TripConfig, base = window.location.href): string {
  const url = new URL(base)
  const query = encodeConfigToQuery(config)
  // сохраняем только параметры конфигуратора, чтобы ссылка не тянула мусор
  const kept = new URLSearchParams()
  for (const key of PARAM_KEYS) {
    const value = new URLSearchParams(query).get(key)
    if (value !== null) kept.set(key, value)
  }
  url.search = kept.toString()
  url.hash = ''
  return url.toString()
}

/** сдвигает ISO-дату на N дней вперёд */
function addDaysISO(iso: string, days: number): string {
  const date = new Date(`${iso}T00:00:00Z`)
  date.setUTCDate(date.getUTCDate() + days)
  return date.toISOString().slice(0, 10)
}

function toInt(value: string | null, fallback: number, min: number, max: number): number {  if (value === null || value.trim() === '') return fallback
  const parsed = Number(value)
  if (!Number.isFinite(parsed)) return fallback
  return Math.min(max, Math.max(min, Math.round(parsed)))
}

// применяем всё валидное, остальное пропускаем и сообщаем в warnings;
// исключение не бросаем, чтобы ссылка не приводила к пустому экрану
export function decodeConfigFromSearch(search: string): DecodeResult {
  const params = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search)
  const base = createEmptyConfig()
  const warnings: string[] = []
  const config: TripConfig = { ...base, extraIds: [] }
  const hasConfig = PARAM_KEYS.some((key) => params.has(key))

  if (!hasConfig) {
    return { config, warnings, hasConfig: false }
  }

  const rawDestination = params.get('d')
  if (rawDestination) {
    const destination = getDestination(rawDestination as DestinationId)
    if (destination) {
      config.destinationId = destination.id
    } else {
      warnings.push('Неизвестное направление в ссылке - выберите его заново.')
    }
  }

  const rawFrom = params.get('from')
  const rawTo = params.get('to')
  const fromValid = rawFrom && isValidISODate(rawFrom)
  const toValid = rawTo && isValidISODate(rawTo)

  if (rawFrom && !fromValid) warnings.push('Некорректная дата заезда в ссылке - оставлена дата по умолчанию.')
  if (rawTo && !toValid) warnings.push('Некорректная дата выезда в ссылке - оставлена дата по умолчанию.')

  if (fromValid) config.startDate = rawFrom as string
  if (fromValid && toValid) {
    if (nightsBetween(config.startDate, rawTo as string) > 0) {
      config.endDate = rawTo as string
    } else {
      warnings.push('Дата выезда в ссылке раньше даты заезда - выезд пересчитан.')
      config.endDate = addDaysISO(config.startDate, 7)
    }
  } else if (fromValid) {
    // длительность поездки по умолчанию
    config.endDate = addDaysISO(config.startDate, 7)
  }

  if (config.startDate < todayISO()) {
    warnings.push('Даты в ссылке уже в прошлом - выберите новые.')
  }

  const rawCity = params.get('c')
  if (rawCity) {
    if (departureCities.some((city) => city.id === rawCity)) {
      config.departureCityId = rawCity
    } else {
      warnings.push('Неизвестный город вылета в ссылке - оставлен по умолчанию.')
    }
  }

  config.guests = toInt(params.get('g'), base.guests, 1, 8)
  if (params.has('b')) {
    const rawBudget = params.get('b')
    if (rawBudget === '0' || rawBudget === '') {
      config.budget = null
    } else {
      config.budget = toInt(rawBudget, base.budget ?? 250_000, 10_000, 10_000_000)
    }
  }

  const rawHotel = params.get('h')
  if (rawHotel) {
    const hotel = getHotel(rawHotel)
    if (hotel) {
      if (config.destinationId && hotel.destinationId !== config.destinationId) {
        warnings.push(`Отель из ссылки не относится к выбранному направлению и не был восстановлен.`)
      } else {
        config.hotelId = hotel.id
        if (!config.destinationId) {
          config.destinationId = hotel.destinationId
        }
      }
    } else {
      warnings.push('Отель из ссылки не найден - выберите заново.')
    }
  }

  const rawFlight = params.get('fl')
  if (rawFlight) {
    const flight = getFlight(rawFlight)
    if (flight) {
      if (config.destinationId && flight.destinationId !== config.destinationId) {
        warnings.push('Рейс из ссылки не ведёт в выбранное направление и не был восстановлен.')
      } else {
        config.flightId = flight.id
        if (!config.destinationId) config.destinationId = flight.destinationId
      }
    } else {
      warnings.push('Рейс из ссылки не найден - выберите заново.')
    }
  }

  const rawRoom = params.get('r')
  if (rawRoom) {
    if (getRoomType(rawRoom)) config.roomTypeId = rawRoom
    else warnings.push('Тип номера из ссылки не найден - выберите заново.')
  }
  const rawMeal = params.get('m')
  if (rawMeal) {
    if (getMealPlan(rawMeal)) config.mealPlanId = rawMeal
    else warnings.push('План питания из ссылки не найден - выберите заново.')
  }

  const rawExtras = params.get('ex')
  if (rawExtras) {
    const known = new Set(extraServices.map((e) => e.id))
    const valid: string[] = []
    const unknown: string[] = []
    for (const id of rawExtras.split(',').map((s) => s.trim()).filter(Boolean)) {
      if (known.has(id)) valid.push(id)
      else unknown.push(id)
    }
    config.extraIds = Array.from(new Set(valid))
    if (unknown.length) {
      warnings.push(`Некоторые услуги из ссылки недоступны и были пропущены: ${unknown.join(', ')}.`)
    }
  }

  return { config: sanitizeConfig(markConfirmed(config)), warnings, hasConfig: true }
}

// восстановленные значения считаются выбором пользователя и идут в прогресс
function markConfirmed(config: TripConfig): TripConfig {
  const confirmed: CategoryKey[] = []
  if (config.destinationId) confirmed.push('destination')
  if (config.startDate && config.endDate) confirmed.push('dates')
  if (config.departureCityId) confirmed.push('departureCity')
  if (config.flightId) confirmed.push('transport')
  if (config.hotelId) confirmed.push('hotel')
  if (config.roomTypeId && config.mealPlanId) confirmed.push('room')
  return { ...config, confirmed }
}
