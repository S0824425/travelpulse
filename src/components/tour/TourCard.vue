<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import type { Destination } from '@/types'
import { formatPrice } from '@/lib/dates'

const props = defineProps<{
  destination: Destination
  /** компактный режим для результатов поиска */
  compact?: boolean
}>()

const router = useRouter()

/** переход в конфигуратор с кодом направления */
function configure() {
  router.push({
    name: 'configure',
    query: { d: props.destination.id },
  })
}

const ratingText = computed(() => props.destination.rating.toFixed(1).replace('.', ','))
</script>

<template>
  <article class="tour" :class="{ 'tour--compact': compact }">
    <router-link
      :to="{ name: 'configure', query: { d: destination.id } }"
      class="tour__media"
      tabindex="-1"
      aria-hidden="true"
    >
      <img
        :src="destination.image"
        :alt="destination.imageAlt"
        loading="lazy"
        width="400"
        height="260"
      />
    </router-link>

    <div class="tour__body">
      <p class="tour__country">{{ destination.label }}</p>
      <h3 class="tour__title">
        <router-link :to="{ name: 'configure', query: { d: destination.id } }" class="tour__title-link">
          {{ destination.city }}
        </router-link>
      </h3>
      <p class="tour__desc">{{ destination.description }}</p>

      <div class="tour__meta">
        <span class="tour__rating" :aria-label="`Рейтинг ${ratingText} из 5`">
          <svg viewBox="0 0 20 20" aria-hidden="true" focusable="false">
            <path
              d="M10 1.8l2.5 5.1 5.6.8-4.1 4 1 5.6-5-2.7-5 2.7 1-5.6-4.1-4 5.6-.8z"
              fill="currentColor"
            />
          </svg>
          {{ ratingText }}
        </span>
        <span class="tour__price">
          <span class="tour__price-label">от</span>
          {{ formatPrice(destination.priceFrom) }}
        </span>
      </div>

      <button type="button" class="tour__cta" @click="configure">
        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <path
            d="M4 7h10M4 12h7M4 17h10M17 5v6M17 13v6"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
          />
          <circle cx="17" cy="11" r="2.4" fill="none" stroke="currentColor" stroke-width="2" />
        </svg>
        Настроить тур
      </button>
    </div>
  </article>
</template>

<style scoped>
.tour {
  display: flex;
  flex-direction: column;
  background: #fff;
  border: 1px solid var(--tp-line);
  border-radius: var(--tp-radius);
  overflow: hidden;
  transition:
    box-shadow 0.18s ease,
    border-color 0.18s ease,
    transform 0.18s ease;
  height: 100%;
}

.tour:hover {
  box-shadow: var(--tp-shadow);
  border-color: #c8d2e2;
  transform: translateY(-2px);
}

.tour__media {
  display: block;
  aspect-ratio: 16 / 10;
  background: var(--tp-surface-2);
  overflow: hidden;
}

.tour__media img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.35s ease;
}

.tour:hover .tour__media img {
  transform: scale(1.04);
}

.tour__body {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 14px;
  flex: 1;
}

.tour__country {
  font-size: var(--tp-fs-xs);
  color: var(--tp-ink-3);
  font-weight: 600;
}

.tour__title {
  font-size: var(--tp-fs-md);
  font-weight: 700;
  line-height: 1.25;
}

.tour__title-link {
  color: var(--tp-ink);
  text-decoration: none;
}

.tour__title-link:hover {
  color: var(--tp-blue);
}

.tour__desc {
  font-size: var(--tp-fs-sm);
  color: var(--tp-ink-3);
  line-height: 1.4;
}

.tour__meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-top: auto;
  padding-top: 10px;
}

.tour__rating {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: var(--tp-fs-sm);
  font-weight: 700;
  color: var(--tp-ink);
}

.tour__rating svg {
  width: 15px;
  height: 15px;
  color: var(--tp-star);
}

.tour__price {
  font-size: var(--tp-fs-base);
  font-weight: 800;
  color: var(--tp-ink);
  white-space: nowrap;
}

.tour__price-label {
  font-size: var(--tp-fs-xs);
  font-weight: 600;
  color: var(--tp-ink-3);
}

.tour__cta {
  margin-top: 10px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  border: 1px solid var(--tp-blue);
  background: var(--tp-blue);
  color: #fff;
  font-weight: 600;
  font-size: var(--tp-fs-sm);
  border-radius: var(--tp-radius-pill);
  padding: 9px 14px;
  min-height: 40px;
  width: 100%;
  transition:
    background-color 0.15s ease,
    border-color 0.15s ease;
}

.tour__cta svg {
  width: 17px;
  height: 17px;
}

.tour__cta:hover {
  background: var(--tp-blue-600);
  border-color: var(--tp-blue-600);
}

.tour--compact .tour__media {
  aspect-ratio: 16 / 9;
}

@media (max-width: 640px) {
  .tour__body {
    padding: 12px;
  }
}
</style>
