<script setup lang="ts">
import { computed } from 'vue'
import StepSection from '@/components/ui/StepSection.vue'
import OptionCard from '@/components/ui/OptionCard.vue'
import StatusBadge from '@/components/ui/StatusBadge.vue'
import { evaluateFlight, availableTransports } from '@/lib/compatibility'
import { formatPrice } from '@/lib/dates'
import type { TripStore } from '../types'

const props = defineProps<{ store: TripStore }>()

const options = computed(() =>
  availableTransports(props.store.config.value).map((flight) => ({
    flight,
    state: evaluateFlight(props.store.config.value, flight),
  })),
)

const modeLabels: Record<string, string> = {
  flight: 'Перелёт',
  train: 'Поезд',
  bus: 'Автобус',
}

function durationText(minutes: number): string {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return m ? `${h} ч ${m} мин` : `${h} ч`
}

const hasDestination = computed(() => Boolean(props.store.config.value.destinationId))
</script>

<template>
  <StepSection
    :index="4"
    title="Транспорт"
    description="Перелёт или другой способ добраться до выбранного места"
    required
    :complete="Boolean(store.config.value.flightId)"
    :conflicted="store.summary.value.conflicts.some((c) => c.category === 'transport')"
  >
    <p v-if="!hasDestination" class="empty-state">
      Сначала выберите направление — тогда появятся доступные рейсы.
    </p>

    <p v-else-if="options.length === 0" class="empty-state">
      Для этого направления пока нет транспорта в демо-каталоге. Попробуйте другое направление.
    </p>

    <div v-else class="grid" role="radiogroup" aria-label="Выберите транспорт">
      <OptionCard
        v-for="{ flight, state } in options"
        :key="flight.id"
        :label="`${flight.airline} · ${flight.flightNumber}`"
        :state="state"
        @select="store.toggle('flightId', flight.id)"
      >
        <span class="transport__row">
          <span class="transport__mode">{{ modeLabels[flight.mode] ?? 'Транспорт' }}</span>
          <span>{{ flight.fromCity }} → {{ flight.toCity }}</span>
        </span>
        <span class="transport__row transport__row--times">
          <span>{{ flight.departTime }} — {{ flight.arriveTime }}</span>
          <span class="transport__dot" aria-hidden="true">·</span>
          <span>в пути {{ durationText(flight.durationMin) }}</span>
          <span class="transport__dot" aria-hidden="true">·</span>
          <span>{{ flight.stops === 0 ? 'без пересадок' : `${flight.stops} пересадка` }}</span>
        </span>
        <span class="transport__row transport__row--bag">
          <span>Багаж: {{ flight.baggage }}</span>
        </span>
        <span v-if="flight.note" class="transport__note">{{ flight.note }}</span>
        <template #aside>
          <span class="transport__price">
            {{ formatPrice(flight.price) }}
            <span class="transport__per">/ чел.</span>
          </span>
        </template>
        <template #footer>
          <StatusBadge :status="state.status" />
        </template>
      </OptionCard>
    </div>
  </StepSection>
</template>

<style scoped>
.grid {
  display: grid;
  gap: 12px;
}

.transport__row {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  align-items: baseline;
  color: var(--tp-ink-2);
  font-size: var(--tp-fs-sm);
}

.transport__row--times {
  color: var(--tp-ink-3);
  font-size: var(--tp-fs-xs);
}

.transport__row--bag {
  color: var(--tp-ink-3);
  font-size: var(--tp-fs-xs);
}

.transport__mode {
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  background: var(--tp-blue-50);
  color: var(--tp-blue);
  padding: 2px 7px;
  border-radius: 5px;
}

.transport__dot {
  opacity: 0.5;
}

.transport__note {
  font-size: var(--tp-fs-xs);
  color: var(--tp-ink-3);
  font-style: italic;
}

.transport__price {
  font-weight: 800;
  font-size: var(--tp-fs-base);
  color: var(--tp-ink);
  white-space: nowrap;
}

.transport__per {
  font-size: 11px;
  font-weight: 600;
  color: var(--tp-ink-3);
}

.empty-state {
  font-size: var(--tp-fs-sm);
  color: var(--tp-ink-3);
  background: var(--tp-surface-2);
  border: 1px dashed var(--tp-line);
  border-radius: var(--tp-radius-sm);
  padding: 16px;
  text-align: center;
}
</style>
