<script setup lang="ts">
import { computed } from 'vue'
import StepSection from '@/components/ui/StepSection.vue'
import OptionCard from '@/components/ui/OptionCard.vue'
import StatusBadge from '@/components/ui/StatusBadge.vue'
import { availableExtras, evaluateExtra } from '@/lib/compatibility'
import { extraCategoryLabels } from '@/data/extras'
import { formatPrice } from '@/lib/dates'
import type { ExtraService } from '@/types'
import type { TripStore } from '../types'

const props = defineProps<{ store: TripStore }>()

const grouped = computed(() => {
  const extras = availableExtras(props.store.config.value)
  const categories: ExtraService['category'][] = ['transfer', 'excursion', 'insurance']
  return categories
    .map((category) => ({
      category,
      label: extraCategoryLabels[category],
      items: extras
        .filter((extra) => extra.category === category)
        .map((extra) => ({ extra, state: evaluateExtra(props.store.config.value, extra) })),
    }))
    .filter((group) => group.items.length > 0)
})

const hasDestination = computed(() => Boolean(props.store.config.value.destinationId))
const selectedCount = computed(() => props.store.config.value.extraIds.length)
</script>

<template>
  <StepSection
    :index="7"
    title="Дополнительные услуги"
    description="Трансфер, экскурсии и страховка — можно выбрать несколько или пропустить"
    :complete="selectedCount > 0"
    :conflicted="store.summary.value.conflicts.some((c) => c.category === 'extras')"
  >
    <p v-if="!hasDestination" class="empty-state">
      Выберите направление — тогда станут доступны услуги для этой поездки.
    </p>

    <p v-else-if="grouped.length === 0" class="empty-state">
      Для этого направления пока нет дополнительных услуг.
    </p>

    <template v-else>
      <div v-for="group in grouped" :key="group.category" class="group">
        <h3 class="group__title">{{ group.label }}</h3>
        <div class="grid">
          <OptionCard
            v-for="{ extra, state } in group.items"
            :key="extra.id"
            control="checkbox"
            :label="extra.name"
            :state="state"
            @select="store.toggleExtra(extra.id)"
          >
            <span class="extra__desc">{{ extra.description }}</span>
            <span v-if="extra.durationHours" class="extra__meta">
              {{ extra.durationHours }} ч
              <template v-if="extra.dateLabel"> · {{ extra.dateLabel }}</template>
            </span>
            <span v-else-if="extra.dateLabel" class="extra__meta">{{ extra.dateLabel }}</span>
            <template #aside>
              <span class="extra__price">
                {{ formatPrice(extra.price) }}
                <span class="extra__per">{{ extra.perPerson ? '/ чел.' : '/ группа' }}</span>
              </span>
            </template>
            <template #footer>
              <StatusBadge :status="state.status" />
            </template>
          </OptionCard>
        </div>
      </div>
    </template>
  </StepSection>
</template>

<style scoped>
.group + .group {
  margin-top: 20px;
  padding-top: 18px;
  border-top: 1px solid var(--tp-line-soft);
}

.group__title {
  font-size: var(--tp-fs-sm);
  font-weight: 700;
  color: var(--tp-ink-2);
  margin-bottom: 10px;
}

.grid {
  display: grid;
  gap: 10px;
}

.extra__desc {
  font-size: var(--tp-fs-sm);
  color: var(--tp-ink-3);
}

.extra__meta {
  font-size: var(--tp-fs-xs);
  color: var(--tp-ink-3);
}

.extra__price {
  font-weight: 800;
  font-size: var(--tp-fs-sm);
  white-space: nowrap;
}

.extra__per {
  display: block;
  font-size: 10px;
  font-weight: 600;
  color: var(--tp-ink-3);
  text-align: right;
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
