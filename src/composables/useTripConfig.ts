import { computed, ref, watch } from 'vue'
import type { CategoryKey, TripConfig } from '@/types'
import { getRoomType } from '@/data/hotels'
import {
  buildSummary,
  confirmCategory,
  createEmptyConfig,
  resetDependentSelections,
  sanitizeConfig,
} from '@/lib/compatibility'
import { decodeConfigFromSearch } from '@/lib/urlState'

export function useTripConfig(initialSearch: string) {
  const decoded = decodeConfigFromSearch(initialSearch)
  const config = ref<TripConfig>(sanitizeConfig(decoded.config))
  const urlWarnings = ref<string[]>(decoded.warnings)

  const summary = computed(() => buildSummary(config.value))

  /** обновляет часть конфигурации */
  function patch(partial: Partial<TripConfig>) {
    config.value = { ...config.value, ...partial }
  }

  /** обновляет поле и отмечает категорию выбранной пользователем */
  function choose(category: CategoryKey, partial: Partial<TripConfig>) {
    config.value = confirmCategory({ ...config.value, ...partial }, category)
  }

  /** повторный клик по выбранному варианту снимает выбор */
  function toggle(field: 'flightId' | 'roomTypeId' | 'mealPlanId' | 'hotelId', id: string) {
    const current = config.value[field]
    patch({ [field]: current === id ? null : id } as Partial<TripConfig>)
  }

  /** доп. услуги - множественный выбор */
  function toggleExtra(id: string) {
    const has = config.value.extraIds.includes(id)
    config.value = {
      ...config.value,
      extraIds: has ? config.value.extraIds.filter((x) => x !== id) : [...config.value.extraIds, id],
    }
  }

  /** сбрасывает конфигурацию целиком */
  function reset() {
    config.value = createEmptyConfig()
    urlWarnings.value = []
  }

  /** сбрасывает выборы, ставшие несовместимыми после смены направления или дат */
  function resetDependents() {
    config.value = resetDependentSelections(config.value)
  }

  function clearHotel() {
    patch({ hotelId: null, roomTypeId: null, mealPlanId: null })
  }

  function clearFlight() {
    patch({ flightId: null })
  }

  function replaceWith(next: TripConfig) {
    config.value = sanitizeConfig(next)
    urlWarnings.value = []
  }

  function dismissWarnings() {
    urlWarnings.value = []
  }

  // число гостей не должно превышать вместимость выбранного номера
  watch(
    () => config.value.roomTypeId,
    (roomId) => {
      if (!roomId) return
      const room = getRoomType(roomId)
      if (room && config.value.guests > room.maxGuests) {
        patch({ guests: room.maxGuests })
      }
    },
  )

  return {
    config,
    summary,
    urlWarnings,
    patch,
    choose,
    toggle,
    toggleExtra,
    reset,
    resetDependents,
    clearHotel,
    clearFlight,
    replaceWith,
    dismissWarnings,
  }
}

export type TripConfigStore = ReturnType<typeof useTripConfig>
