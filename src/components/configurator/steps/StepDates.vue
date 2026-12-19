<script setup lang="ts">
import { computed } from 'vue'
import StepSection from '@/components/ui/StepSection.vue'
import { formatFullDate, nightsLabel, nightsBetween, todayISO } from '@/lib/dates'
import type { TripStore } from '../types'

const props = defineProps<{ store: TripStore }>()

const today = todayISO()

const nights = computed(() =>
  nightsBetween(props.store.config.value.startDate, props.store.config.value.endDate),
)

const errors = computed(() => {
  const { startDate, endDate } = props.store.config.value
  const list: string[] = []
  if (!startDate) list.push('Укажите дату заезда.')
  if (!endDate) list.push('Укажите дату выезда.')
  if (startDate && startDate < today) list.push('Дата заезда уже прошла - выберите будущую дату.')
  if (startDate && endDate && nightsBetween(startDate, endDate) === 0) {
    list.push('Дата выезда должна быть позже даты заезда.')
  }
  return list
})

const isComplete = computed(() => errors.value.length === 0)

/** быстрый выбор длительности */
const presets = [
  { label: '3 ночи', nights: 3 },
  { label: '5 ночей', nights: 5 },
  { label: '7 ночей', nights: 7 },
  { label: '10 ночей', nights: 10 },
]

function applyPreset(count: number) {
  const start = props.store.config.value.startDate
  if (!start) return
  const date = new Date(`${start}T00:00:00Z`)
  date.setUTCDate(date.getUTCDate() + count)
  props.store.choose('dates', { endDate: date.toISOString().slice(0, 10) })
}

const activePreset = computed(() => presets.find((p) => p.nights === nights.value)?.nights ?? null)
</script>

<template>
  <StepSection
    :index="2"
    title="Даты и продолжительность"
    description="От дат зависят доступность отелей, рейсов и экскурсий"
    required
    :complete="isComplete"
    :conflicted="store.summary.value.conflicts.some((c) => c.category === 'dates')"
  >
    <div class="dates">
      <div class="dates__fields">
        <div class="field">
          <label for="cfg-start">Дата заезда / вылета</label>
          <input
            id="cfg-start"
            type="date"
            :value="store.config.value.startDate"
            :min="today"
            :aria-invalid="errors.length > 0"
            aria-describedby="cfg-dates-help"
            @input="store.choose('dates', { startDate: ($event.target as HTMLInputElement).value })"
          />
        </div>

        <div class="field">
          <label for="cfg-end">Дата выезда / возвращения</label>
          <input
            id="cfg-end"
            type="date"
            :value="store.config.value.endDate"
            :min="store.config.value.startDate || today"
            :aria-invalid="errors.length > 0"
            aria-describedby="cfg-dates-help"
            @input="store.choose('dates', { endDate: ($event.target as HTMLInputElement).value })"
          />
        </div>

        <div class="field">
          <label for="cfg-guests">Гостей</label>
          <select
            id="cfg-guests"
            :value="store.config.value.guests"
            @change="store.patch({ guests: Number(($event.target as HTMLSelectElement).value) })"
          >
            <option v-for="n in 8" :key="n" :value="n">{{ n }}</option>
          </select>
        </div>
      </div>

      <div class="dates__presets" role="group" aria-label="Быстрый выбор длительности">
        <button
          v-for="preset in presets"
          :key="preset.nights"
          type="button"
          class="chip"
          :class="{ 'chip--active': activePreset === preset.nights }"
          :aria-pressed="activePreset === preset.nights"
          @click="applyPreset(preset.nights)"
        >
          {{ preset.label }}
        </button>
      </div>

      <p v-if="isComplete" class="dates__summary" id="cfg-dates-help">
        {{ formatFullDate(store.config.value.startDate) }} - {{ formatFullDate(store.config.value.endDate) }}
        · <strong>{{ nightsLabel(nights) }}</strong> для {{ store.config.value.guests }}
        {{ store.config.value.guests === 1 ? 'гостя' : 'гостей' }}
      </p>

      <ul v-else class="dates__errors" id="cfg-dates-help" role="alert">
        <li v-for="error in errors" :key="error">{{ error }}</li>
      </ul>
    </div>
  </StepSection>
</template>

<style scoped>
.dates {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.dates__fields {
  display: grid;
  grid-template-columns: 1fr 1fr 120px;
  gap: 12px;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}

.field label {
  font-size: var(--tp-fs-xs);
  font-weight: 600;
  color: var(--tp-ink-3);
}

.field input,
.field select {
  border: 1px solid var(--tp-line);
  border-radius: var(--tp-radius-sm);
  padding: 10px 12px;
  font-size: var(--tp-fs-sm);
  background: #fff;
  min-height: 44px;
  width: 100%;
}

.field input:focus,
.field select:focus {
  outline: none;
  border-color: var(--tp-blue);
  box-shadow: 0 0 0 3px rgba(0, 77, 191, 0.12);
}

.field input[aria-invalid='true'] {
  border-color: #e0a19a;
}

.dates__presets {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.chip {
  border: 1px solid var(--tp-line);
  background: #fff;
  border-radius: var(--tp-radius-pill);
  padding: 6px 14px;
  font-size: var(--tp-fs-xs);
  font-weight: 600;
  color: var(--tp-ink-2);
  min-height: 34px;
}

.chip:hover {
  border-color: var(--tp-blue-400);
  color: var(--tp-blue);
}

.chip--active {
  background: var(--tp-blue);
  border-color: var(--tp-blue);
  color: #fff;
}

.dates__summary {
  font-size: var(--tp-fs-sm);
  color: var(--tp-ink-2);
  background: var(--tp-surface-2);
  border-radius: var(--tp-radius-sm);
  padding: 10px 12px;
}

.dates__errors {
  display: grid;
  gap: 4px;
  font-size: var(--tp-fs-sm);
  color: var(--tp-danger);
  background: var(--tp-danger-bg);
  border-radius: var(--tp-radius-sm);
  padding: 10px 12px;
}

@media (max-width: 720px) {
  .dates__fields {
    grid-template-columns: 1fr 1fr;
  }

  .dates__fields .field:last-child {
    grid-column: 1 / -1;
  }
}
</style>
