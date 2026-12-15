<script setup lang="ts">
import { destinations } from '@/data/destinations'
import StepSection from '@/components/ui/StepSection.vue'
import OptionCard from '@/components/ui/OptionCard.vue'
import StatusBadge from '@/components/ui/StatusBadge.vue'
import { formatPrice } from '@/lib/dates'
import type { DestinationId } from '@/types'
import type { TripStore } from '../types'

defineProps<{ store: TripStore }>()
</script>

<template>
  <StepSection
    :index="1"
    title="Направление"
    description="Заполняется автоматически при переходе из карточки тура"
    required
    :complete="Boolean(store.config.value.destinationId)"
    :conflicted="store.summary.value.conflicts.some((c) => c.category === 'destination')"
  >
    <div role="radiogroup" aria-label="Выберите направление" class="grid grid--dest">
      <OptionCard
        v-for="destination in destinations"
        :key="destination.id"
        :label="destination.label"
        :state="{
          status: store.config.value.destinationId === destination.id ? 'selected' : 'available',
        }"
        @select="store.choose('destination', { destinationId: destination.id as DestinationId })"
      >
        <span class="dest__meta">
          <span>{{ destination.description }}</span>
          <span class="dest__price">от {{ formatPrice(destination.priceFrom) }}</span>
        </span>
        <span class="dest__rating">★ {{ destination.rating.toFixed(1).replace('.', ',') }}</span>
        <template #aside>
          <StatusBadge
            :status="store.config.value.destinationId === destination.id ? 'selected' : 'available'"
          />
        </template>
      </OptionCard>
    </div>
  </StepSection>
</template>

<style scoped>
.grid--dest {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.dest__meta {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 12px;
  align-items: baseline;
}

.dest__price {
  font-weight: 700;
  color: var(--tp-ink-2);
  font-size: var(--tp-fs-xs);
}

.dest__rating {
  font-size: var(--tp-fs-xs);
  font-weight: 700;
  color: var(--tp-ink-2);
}

@media (max-width: 720px) {
  .grid--dest {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
