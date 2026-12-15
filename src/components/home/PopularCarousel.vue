<script setup lang="ts">
import { ref } from 'vue'
import { destinations } from '@/data/destinations'

const items = destinations.filter((d) => ['paris', 'rome', 'bali', 'olkhon', 'dubai'].includes(d.id))
const track = ref<HTMLElement | null>(null)
const atStart = ref(true)
const atEnd = ref(false)

function scrollBy(direction: -1 | 1) {
  const el = track.value
  if (!el) return
  el.scrollBy({ left: direction * (el.clientWidth * 0.8), behavior: 'smooth' })
}

function updateEdges() {
  const el = track.value
  if (!el) return
  atStart.value = el.scrollLeft <= 4
  atEnd.value = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4
}
</script>

<template>
  <section class="tp-section" aria-labelledby="popular-heading">
    <div class="tp-container">
      <div class="tp-section__head">
        <h2 id="popular-heading" class="tp-section__title">Популярные туры</h2>
        <div class="carousel__controls">
          <button
            type="button"
            class="carousel__arrow"
            :disabled="atStart"
            @click="scrollBy(-1)"
          >
            <span class="tp-sr-only">Предыдущие направления</span>
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
            </svg>
          </button>
          <button
            type="button"
            class="carousel__arrow"
            :disabled="atEnd"
            @click="scrollBy(1)"
          >
            <span class="tp-sr-only">Следующие направления</span>
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
            </svg>
          </button>
        </div>
      </div>
    </div>

    <div class="tp-container">
      <ul
        ref="track"
        class="carousel__track"
        tabindex="0"
        aria-label="Популярные направления, прокрутите по горизонтали"
        @scroll.passive="updateEdges"
      >
        <li v-for="destination in items" :key="destination.id" class="carousel__item">
          <RouterLink
            :to="{ name: 'configure', query: { d: destination.id } }"
            class="carousel__card"
          >
            <span class="carousel__avatar">
              <img :src="destination.image" :alt="destination.imageAlt" loading="lazy" width="132" height="132" />
            </span>
            <span class="carousel__label">{{ destination.city }}</span>
            <span class="carousel__price">от {{ destination.priceFrom.toLocaleString('ru-RU') }} ₽</span>
          </RouterLink>
        </li>
      </ul>
    </div>
  </section>
</template>

<style scoped>
.carousel__controls {
  display: flex;
  gap: 8px;
}

.carousel__arrow {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  border: 1px solid var(--tp-line);
  background: #fff;
  color: var(--tp-ink-2);
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.carousel__arrow svg {
  width: 18px;
  height: 18px;
}

.carousel__arrow:hover:not(:disabled) {
  border-color: var(--tp-blue);
  color: var(--tp-blue);
}

.carousel__arrow:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.carousel__track {
  display: flex;
  gap: 26px;
  overflow-x: auto;
  padding: 4px 2px 14px;
  scroll-snap-type: x proximity;
  scrollbar-width: thin;
}

.carousel__item {
  flex: 0 0 auto;
  scroll-snap-align: start;
}

.carousel__card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  width: 150px;
  text-decoration: none;
  color: inherit;
  padding: 6px;
  border-radius: var(--tp-radius);
}

.carousel__card:hover {
  background: var(--tp-surface-2);
}

.carousel__avatar {
  width: 128px;
  height: 128px;
  border-radius: 50%;
  overflow: hidden;
  background: var(--tp-surface-2);
  box-shadow: var(--tp-shadow);
}

.carousel__avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s ease;
}

.carousel__card:hover .carousel__avatar img {
  transform: scale(1.05);
}

.carousel__label {
  font-weight: 600;
  font-size: var(--tp-fs-base);
  color: var(--tp-ink);
}

.carousel__price {
  font-size: var(--tp-fs-xs);
  color: var(--tp-ink-3);
}

@media (max-width: 620px) {
  .carousel__track {
    gap: 14px;
  }

  .carousel__card {
    width: 112px;
  }

  .carousel__avatar {
    width: 96px;
    height: 96px;
  }
}
</style>
