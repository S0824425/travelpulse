<script setup lang="ts">
import { computed } from 'vue'
import StepSection from '@/components/ui/StepSection.vue'
import OptionCard from '@/components/ui/OptionCard.vue'
import StatusBadge from '@/components/ui/StatusBadge.vue'
import { availableHotels, evaluateHotel } from '@/lib/compatibility'
import { formatPrice } from '@/lib/dates'
import type { TripStore } from '../types'

const props = defineProps<{ store: TripStore }>()

const options = computed(() =>
  availableHotels(props.store.config.value).map((hotel) => ({
    hotel,
    state: evaluateHotel(props.store.config.value, hotel),
  })),
)

const hasDestination = computed(() => Boolean(props.store.config.value.destinationId))

function select(hotelId: string) {
  // номер и питание принадлежат отелю, поэтому сбрасываются при его смене
  if (props.store.config.value.hotelId !== hotelId) {
    props.store.patch({ hotelId, roomTypeId: null, mealPlanId: null })
  } else {
    props.store.toggle('hotelId', hotelId)
  }
}

function starText(stars: number): string {
  return '★'.repeat(stars)
}
</script>

<template>
  <StepSection
    :index="5"
    title="Проживание"
    description="Отели, доступные в выбранном направлении и на выбранные даты"
    required
    :complete="Boolean(store.config.value.hotelId)"
    :conflicted="store.summary.value.conflicts.some((c) => c.category === 'hotel')"
  >
    <p v-if="!hasDestination" class="empty-state">
      Выберите направление, чтобы увидеть отели.
    </p>

    <p v-else-if="options.length === 0" class="empty-state">
      В выбранном направлении пока нет отелей в демо-каталоге.
    </p>

    <div v-else class="grid" role="radiogroup" aria-label="Выберите отель">
      <OptionCard
        v-for="{ hotel, state } in options"
        :key="hotel.id"
        :label="hotel.name"
        :state="state"
        @select="select(hotel.id)"
      >
        <span class="hotel__row">
          <span class="hotel__stars" :aria-label="`${hotel.stars} звезды`">{{ starText(hotel.stars) }}</span>
          <span class="hotel__rating">
            <svg viewBox="0 0 20 20" aria-hidden="true" focusable="false">
              <path d="M10 1.8l2.5 5.1 5.6.8-4.1 4 1 5.6-5-2.7-5 2.7 1-5.6-4.1-4 5.6-.8z" fill="currentColor" />
            </svg>
            {{ hotel.rating.toFixed(1).replace('.', ',') }}
            <span class="hotel__reviews">· {{ hotel.reviews.toLocaleString('ru-RU') }} отзывов</span>
          </span>
        </span>
        <span class="hotel__desc">{{ hotel.shortDescription }}</span>
        <span class="hotel__amenities">
          <span v-for="amenity in hotel.amenities" :key="amenity" class="hotel__amenity">{{ amenity }}</span>
        </span>
        <template #aside>
          <span class="hotel__price">
            {{ formatPrice(hotel.pricePerNight) }}
            <span class="hotel__per">/ ночь за чел.</span>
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

.hotel__row {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 12px;
  align-items: center;
}

.hotel__stars {
  color: var(--tp-star);
  font-size: var(--tp-fs-xs);
  letter-spacing: 1px;
}

.hotel__rating {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  font-size: var(--tp-fs-xs);
  font-weight: 700;
  color: var(--tp-ink-2);
}

.hotel__rating svg {
  width: 13px;
  height: 13px;
  color: var(--tp-star);
}

.hotel__reviews {
  font-weight: 500;
  color: var(--tp-ink-3);
}

.hotel__desc {
  font-size: var(--tp-fs-sm);
  color: var(--tp-ink-3);
}

.hotel__amenities {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  margin-top: 2px;
}

.hotel__amenity {
  font-size: 10px;
  font-weight: 600;
  color: var(--tp-ink-3);
  background: var(--tp-surface-2);
  border-radius: 5px;
  padding: 2px 7px;
}

.hotel__price {
  font-weight: 800;
  font-size: var(--tp-fs-base);
  white-space: nowrap;
}

.hotel__per {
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

@media (max-width: 560px) {
  .hotel__price {
    font-size: var(--tp-fs-sm);
  }
}
</style>
