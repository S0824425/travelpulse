<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import TourCard from '@/components/tour/TourCard.vue'
import { destinations, departureCities } from '@/data/destinations'
import { formatDayMonth } from '@/lib/dates'

const route = useRoute()
const loading = ref(true)

onMounted(() => {
  window.setTimeout(() => {
    loading.value = false
  }, 240)
})

watch(
  () => route.query,
  () => {
    loading.value = true
    window.setTimeout(() => {
      loading.value = false
    }, 240)
  },
)

const query = computed(() => (typeof route.query.q === 'string' ? route.query.q.trim() : ''))

const results = computed(() => {
  const q = query.value.toLowerCase()
  const directId = typeof route.query.d === 'string' ? route.query.d : null
  return destinations.filter((destination) => {
    if (directId) return destination.id === directId
    if (!q) return true
    const haystack = `${destination.label} ${destination.city} ${destination.country} ${destination.description}`.toLowerCase()
    return haystack.includes(q)
  })
})

const dateSummary = computed(() => {
  const from = typeof route.query.from === 'string' ? route.query.from : null
  const to = typeof route.query.to === 'string' ? route.query.to : null
  if (!from || !to) return null
  try {
    return `${formatDayMonth(from)} — ${formatDayMonth(to)}`
  } catch {
    return null
  }
})

const guestsSummary = computed(() => {
  const guests = Number(route.query.guests)
  return Number.isFinite(guests) && guests > 0 ? `${guests} гостя` : null
})

const departureSummary = computed(() => {
  const id = typeof route.query.departure === 'string' ? route.query.departure : null
  return id ? (departureCities.find((c) => c.id === id)?.name ?? null) : null
})
</script>

<template>
  <div class="search">
    <div class="search__head">
      <div class="tp-container">
        <nav class="search__crumbs" aria-label="Хлебные крошки">
          <RouterLink to="/">Главная</RouterLink>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Поиск туров</span>
        </nav>
        <h1 class="search__title">
          <template v-if="query">Результаты по запросу «{{ query }}»</template>
          <template v-else>Все направления</template>
        </h1>
        <ul v-if="dateSummary || guestsSummary || departureSummary" class="search__filters">
          <li v-if="dateSummary">{{ dateSummary }}</li>
          <li v-if="guestsSummary">{{ guestsSummary }}</li>
          <li v-if="departureSummary">Вылет из {{ departureSummary }}</li>
        </ul>
      </div>
    </div>

    <div class="tp-container search__body">
      <div v-if="loading" class="search__grid" aria-busy="true" aria-live="polite">
        <span class="tp-sr-only">Загружаем результаты…</span>
        <div v-for="n in 3" :key="n" class="search__skeleton" />
      </div>

      <div v-else-if="results.length === 0" class="search__empty" role="status">
        <svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">
          <circle cx="21" cy="21" r="13" fill="none" stroke="currentColor" stroke-width="2.4" />
          <path d="M31 31l9 9" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" />
        </svg>
        <h2 class="search__empty-title">Ничего не найдено</h2>
        <p class="search__empty-text">
          Попробуйте другое название или выберите из популярных направлений ниже.
        </p>
        <div class="search__empty-actions">
          <RouterLink to="/search" class="tp-btn tp-btn--blue">Показать все направления</RouterLink>
          <RouterLink to="/" class="tp-btn tp-btn--ghost">На главную</RouterLink>
        </div>
      </div>

      <template v-else>
        <p class="search__count">
          {{ results.length }} {{ results.length === 1 ? 'направление' : 'направления' }}
        </p>
        <ul class="search__grid">
          <li v-for="destination in results" :key="destination.id">
            <TourCard :destination="destination" compact />
          </li>
        </ul>
      </template>
    </div>
  </div>
</template>

<style scoped>
.search__head {
  background: var(--tp-blue);
  color: #fff;
  padding: 16px 0 26px;
}

.search__crumbs {
  display: flex;
  gap: 6px;
  font-size: var(--tp-fs-xs);
  color: rgba(255, 255, 255, 0.75);
  margin-bottom: 10px;
}

.search__crumbs a {
  color: rgba(255, 255, 255, 0.85);
  text-decoration: none;
}

.search__crumbs a:hover {
  text-decoration: underline;
}

.search__title {
  font-size: var(--tp-fs-lg);
  font-weight: 800;
  letter-spacing: -0.01em;
}

.search__filters {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  margin-top: 12px;
}

.search__filters li {
  background: rgba(255, 255, 255, 0.16);
  border-radius: var(--tp-radius-pill);
  padding: 5px 13px;
  font-size: var(--tp-fs-xs);
  font-weight: 600;
}

.search__body {
  padding-top: 22px;
}

.search__count {
  font-size: var(--tp-fs-xs);
  color: var(--tp-ink-3);
  margin-bottom: 14px;
}

.search__grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 20px;
}

.search__skeleton {
  height: 340px;
  border-radius: var(--tp-radius);
  background: linear-gradient(90deg, #eef1f6 25%, #f7f9fc 50%, #eef1f6 75%);
  background-size: 200% 100%;
  animation: shimmer 1.3s infinite;
}

@keyframes shimmer {
  from {
    background-position: 200% 0;
  }
  to {
    background-position: -200% 0;
  }
}

.search__empty {
  text-align: center;
  padding: 60px 20px;
  color: var(--tp-ink-3);
}

.search__empty svg {
  width: 56px;
  height: 56px;
  color: var(--tp-line);
  margin: 0 auto 14px;
}

.search__empty-title {
  font-size: var(--tp-fs-md);
  font-weight: 700;
  color: var(--tp-ink);
  margin-bottom: 6px;
}

.search__empty-text {
  font-size: var(--tp-fs-sm);
  max-width: 46ch;
  margin: 0 auto 18px;
}

.search__empty-actions {
  display: flex;
  gap: 10px;
  justify-content: center;
  flex-wrap: wrap;
}

@media (max-width: 1024px) {
  .search__grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 620px) {
  .search__grid {
    grid-template-columns: minmax(0, 1fr);
    gap: 16px;
  }
}
</style>
