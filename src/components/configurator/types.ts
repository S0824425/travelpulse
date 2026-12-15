import type { Ref, ComputedRef } from 'vue'
import type { CategoryKey, TripConfig } from '@/types'
import type { TripSummary } from '@/lib/compatibility'

/** Единый контракт, который получают все шаги конфигуратора. */
export interface TripStore {
  config: Ref<TripConfig>
  summary: ComputedRef<TripSummary>
  patch: (partial: Partial<TripConfig>) => void
  /** Выбор с отметкой категории как заполненной. */
  choose: (category: CategoryKey, partial: Partial<TripConfig>) => void
  toggle: (field: 'flightId' | 'roomTypeId' | 'mealPlanId' | 'hotelId', id: string) => void
  toggleExtra: (id: string) => void
  reset: () => void
  resetDependents: () => void
  clearHotel: () => void
  clearFlight: () => void
  replaceWith: (config: TripConfig) => void
}
