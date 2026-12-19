<script setup lang="ts">
import { computed } from 'vue'
import StepSection from '@/components/ui/StepSection.vue'
import OptionCard from '@/components/ui/OptionCard.vue'
import StatusBadge from '@/components/ui/StatusBadge.vue'
import { allMealPlans, allRooms, evaluateMealPlan, evaluateRoom } from '@/lib/compatibility'
import { getHotel } from '@/data/hotels'
import { formatPrice } from '@/lib/dates'
import type { TripStore } from '../types'

const props = defineProps<{ store: TripStore }>()

const hotel = computed(() => getHotel(props.store.config.value.hotelId))
const hasHotel = computed(() => Boolean(hotel.value))

/** только номера, доступные в выбранном отеле */
const rooms = computed(() => {
  const roomIds = hotel.value?.roomTypeIds ?? []
  return allRooms()
    .filter((room) => roomIds.includes(room.id))
    .map((room) => ({ room, state: evaluateRoom(props.store.config.value, room.id) }))
})

const meals = computed(() => {
  const mealIds = hotel.value?.mealPlanIds ?? []
  return allMealPlans()
    .filter((meal) => mealIds.includes(meal.id))
    .map((meal) => ({ meal, state: evaluateMealPlan(props.store.config.value, meal.id) }))
})

const isComplete = computed(() =>
  Boolean(props.store.config.value.roomTypeId && props.store.config.value.mealPlanId),
)
</script>

<template>
  <StepSection
    :index="6"
    title="Номер и питание"
    description="Доступные варианты зависят от выбранного отеля"
    required
    :complete="isComplete"
    :conflicted="
      store.summary.value.conflicts.some((c) => c.category === 'room') ||
      (!hasHotel && Boolean(store.config.value.roomTypeId || store.config.value.mealPlanId))
    "
  >
    <p v-if="!hasHotel" class="empty-state">
      Выберите отель в предыдущем шаге - типы номеров и планы питания появятся здесь.
    </p>

    <template v-else>
      <div class="sub">
        <h3 class="sub__title">Тип номера</h3>
        <div class="grid" role="radiogroup" aria-label="Выберите тип номера">
          <OptionCard
            v-for="{ room, state } in rooms"
            :key="room.id"
            :label="room.name"
            :state="state"
            @select="store.toggle('roomTypeId', room.id)"
          >
            <span class="sub__desc">{{ room.description }}</span>
            <span class="sub__meta">
              {{ room.area }} м² · до {{ room.maxGuests }} гостей
              <template v-if="room.features.length"> · {{ room.features.join(', ') }}</template>
            </span>
            <template #aside>
              <span class="sub__price">
                <template v-if="room.priceDelta > 0">+{{ formatPrice(room.priceDelta) }}</template>
                <template v-else>включено</template>
                <span class="sub__per">/ ночь за чел.</span>
              </span>
            </template>
            <template #footer>
              <StatusBadge :status="state.status" />
            </template>
          </OptionCard>
        </div>
      </div>

      <div class="sub">
        <h3 class="sub__title">Питание</h3>
        <div class="grid grid--compact" role="radiogroup" aria-label="Выберите план питания">
          <OptionCard
            v-for="{ meal, state } in meals"
            :key="meal.id"
            :label="meal.name"
            :state="state"
            @select="store.toggle('mealPlanId', meal.id)"
          >
            <span class="sub__desc">{{ meal.description }}</span>
            <template #aside>
              <span class="sub__price">
                <template v-if="meal.pricePerNight > 0">+{{ formatPrice(meal.pricePerNight) }}</template>
                <template v-else>бесплатно</template>
                <span class="sub__per">/ ночь за чел.</span>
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
.sub {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.sub + .sub {
  margin-top: 20px;
  padding-top: 18px;
  border-top: 1px solid var(--tp-line-soft);
}

.sub__title {
  font-size: var(--tp-fs-sm);
  font-weight: 700;
  color: var(--tp-ink-2);
}

.grid {
  display: grid;
  gap: 10px;
}

.grid--compact {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.sub__desc {
  font-size: var(--tp-fs-sm);
  color: var(--tp-ink-3);
}

.sub__meta {
  font-size: var(--tp-fs-xs);
  color: var(--tp-ink-3);
}

.sub__price {
  font-weight: 800;
  font-size: var(--tp-fs-sm);
  white-space: nowrap;
}

.sub__per {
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

@media (max-width: 720px) {
  .grid--compact {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
