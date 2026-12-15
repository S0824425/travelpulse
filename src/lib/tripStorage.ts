import type { DestinationId, TripConfig } from '@/types'
import { getDestination } from '@/data/destinations'
import { createEmptyConfig, sanitizeConfig } from './compatibility'

const STORAGE_KEY = 'travelpulse:saved-trips:v1'
export const MAX_SAVED_TRIPS = 8

export interface SavedTrip {
  id: string
  name: string
  /** ISO-время создания */
  createdAt: string
  /** ISO-время последнего обновления */
  updatedAt: string
  config: TripConfig
  /** кэш суммы для списка */
  totalPrice: number
  summaryLabel: string
}

export interface SaveResult {
  ok: boolean
  error?: string
}

function isStorageAvailable(): boolean {
  try {
    const probe = '__tp_probe__'
    window.localStorage.setItem(probe, '1')
    window.localStorage.removeItem(probe)
    return true
  } catch {
    return false
  }
}

function isValidConfigShape(value: unknown): value is TripConfig {
  if (!value || typeof value !== 'object') return false
  const config = value as Record<string, unknown>
  return (
    typeof config.startDate === 'string' &&
    typeof config.endDate === 'string' &&
    typeof config.guests === 'number' &&
    Array.isArray(config.extraIds)
  )
}

function normalizeSavedTrip(raw: unknown): SavedTrip | null {
  if (!raw || typeof raw !== 'object') return null
  const item = raw as Record<string, unknown>
  if (typeof item.id !== 'string' || !isValidConfigShape(item.config)) return null

  const config = sanitizeConfig({ ...createEmptyConfig(), ...(item.config as TripConfig) })
  if (config.destinationId && !getDestination(config.destinationId as DestinationId)) {
    config.destinationId = null
  }

  return {
    id: item.id,
    name: typeof item.name === 'string' && item.name.trim() ? item.name : 'Вариант поездки',
    createdAt: typeof item.createdAt === 'string' ? item.createdAt : new Date().toISOString(),
    updatedAt: typeof item.updatedAt === 'string' ? item.updatedAt : new Date().toISOString(),
    config,
    totalPrice: typeof item.totalPrice === 'number' ? item.totalPrice : 0,
    summaryLabel: typeof item.summaryLabel === 'string' ? item.summaryLabel : '',
  }
}

export function loadSavedTrips(): SavedTrip[] {
  if (typeof window === 'undefined' || !isStorageAvailable()) return []
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed
      .map(normalizeSavedTrip)
      .filter((item): item is SavedTrip => item !== null)
      .slice(0, MAX_SAVED_TRIPS)
  } catch {
    // повреждённый JSON не должен ломать страницу
    return []
  }
}

function persist(trips: SavedTrip[]): SaveResult {
  if (!isStorageAvailable()) {
    return { ok: false, error: 'Браузер запретил сохранение. Проверьте настройки приватности.' }
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(trips.slice(0, MAX_SAVED_TRIPS)))
    return { ok: true }
  } catch {
    return { ok: false, error: 'Не удалось сохранить: хранилище переполнено.' }
  }
}

export function saveTrip(trip: Omit<SavedTrip, 'id' | 'createdAt' | 'updatedAt'>): SaveResult {
  const existing = loadSavedTrips()
  const now = new Date().toISOString()
  const next: SavedTrip[] = [
    {
      ...trip,
      id: createId(),
      createdAt: now,
      updatedAt: now,
    },
    ...existing,
  ]
  return persist(next)
}

export function deleteSavedTrip(id: string): SaveResult {
  return persist(loadSavedTrips().filter((trip) => trip.id !== id))
}

export function renameSavedTrip(id: string, name: string): SaveResult {
  return persist(
    loadSavedTrips().map((trip) =>
      trip.id === id ? { ...trip, name: name.trim() || trip.name, updatedAt: new Date().toISOString() } : trip,
    ),
  )
}

function createId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID()
  }
  return `trip-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

/** уникальное имя по умолчанию, например "Франция, Париж (2)" */
export function suggestTripName(config: TripConfig, existing: SavedTrip[]): string {
  const base = `${getBaseName(config)}`
  const used = existing.map((t) => t.name)
  if (!used.includes(base)) return base
  let index = 2
  while (used.includes(`${base} (${index})`)) index += 1
  return `${base} (${index})`
}

function getBaseName(config: TripConfig): string {
  const destination = getDestination(config.destinationId)
  return destination ? destination.label : 'Вариант поездки'
}
