<script setup lang="ts">
import { departureCities } from '@/data/destinations'
import StepSection from '@/components/ui/StepSection.vue'
import type { TripStore } from '../types'

defineProps<{ store: TripStore }>()
</script>

<template>
  <StepSection
    :index="3"
    title="Город вылета"
    description="От города зависит набор доступных рейсов"
    required
    :complete="Boolean(store.config.value.departureCityId)"
  >
    <fieldset class="cities">
      <legend class="tp-sr-only">Выберите город вылета</legend>
      <label
        v-for="city in departureCities"
        :key="city.id"
        class="city"
        :class="{ 'city--selected': store.config.value.departureCityId === city.id }"
      >
        <input
          type="radio"
          name="departure-city"
          :value="city.id"
          :checked="store.config.value.departureCityId === city.id"
          class="city__input"
          @change="store.choose('departureCity', { departureCityId: city.id })"
        />
        <span class="city__name">{{ city.name }}</span>
        <span class="city__code">{{ city.code }}</span>
      </label>
    </fieldset>
  </StepSection>
</template>

<style scoped>
.cities {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
  border: 0;
  padding: 0;
  margin: 0;
}

.city {
  display: flex;
  align-items: center;
  gap: 8px;
  border: 1px solid var(--tp-line);
  border-radius: var(--tp-radius-sm);
  padding: 12px 14px;
  cursor: pointer;
  background: #fff;
  min-height: 48px;
  transition:
    border-color 0.15s ease,
    background-color 0.15s ease;
}

.city:hover {
  border-color: var(--tp-blue-400);
}

.city--selected {
  border-color: var(--tp-blue);
  background: var(--tp-blue-50);
  box-shadow: 0 0 0 2px rgba(0, 77, 191, 0.14);
}

.city:focus-within {
  outline: 3px solid var(--tp-focus);
  outline-offset: 2px;
}

.city__input {
  position: absolute;
  opacity: 0;
  width: 1px;
  height: 1px;
  pointer-events: none;
}

.city__name {
  font-weight: 600;
  font-size: var(--tp-fs-sm);
  flex: 1;
  min-width: 0;
}

.city__code {
  font-size: 11px;
  font-weight: 700;
  color: var(--tp-ink-3);
  background: var(--tp-surface-2);
  border-radius: 5px;
  padding: 2px 6px;
}

.city--selected .city__code {
  background: #fff;
  color: var(--tp-blue);
}

@media (max-width: 720px) {
  .cities {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 420px) {
  .cities {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
