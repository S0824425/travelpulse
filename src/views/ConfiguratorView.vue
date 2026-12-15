<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useTripConfig } from '@/composables/useTripConfig'
import { buildShareUrl } from '@/lib/urlState'
import { loadSavedTrips, saveTrip, suggestTripName } from '@/lib/tripStorage'
import { getDestination } from '@/data/destinations'
import { buildSummary, findConflicts } from '@/lib/compatibility'
import { formatDayMonth, formatPrice, nightsBetween } from '@/lib/dates'

import StepDestination from '@/components/configurator/steps/StepDestination.vue'
import StepDates from '@/components/configurator/steps/StepDates.vue'
import StepDepartureCity from '@/components/configurator/steps/StepDepartureCity.vue'
import StepTransport from '@/components/configurator/steps/StepTransport.vue'
import StepHotel from '@/components/configurator/steps/StepHotel.vue'
import StepRoomMeal from '@/components/configurator/steps/StepRoomMeal.vue'
import StepExtras from '@/components/configurator/steps/StepExtras.vue'
import SummaryPanel from '@/components/configurator/SummaryPanel.vue'

const store = useTripConfig(typeof window !== 'undefined' ? window.location.search : '')
const router = useRouter()

const loading = ref(true)
const toast = ref<string | null>(null)
const summaryOpenMobile = ref(false)
const summaryRef = ref<HTMLElement | null>(null)

onMounted(() => {
  // короткая пауза, чтобы показать скелетон загрузки каталога
  window.setTimeout(() => {
    loading.value = false
  }, 260)
})

const destination = computed(() => getDestination(store.config.value.destinationId))
const conflicts = computed(() => findConflicts(store.config.value))
const hasConflicts = computed(() => conflicts.value.length > 0)

/** куда возвращаться из конфигуратора */
const backLink = computed(() => {
  const d = store.config.value.destinationId
  return d ? { name: 'home', hash: `#tour-${d}` } : { name: 'search' }
})

const backLabel = computed(() => (destination.value ? 'К карточке тура' : 'К поиску туров'))

// состояние синхронизируется в query, чтобы ссылкой можно было поделиться
watch(
  () => store.config.value,
  (config) => {
    const query = Object.fromEntries(new URLSearchParams(buildShareUrl(config).split('?')[1] ?? ''))
    router.replace({ query }).catch(() => {
      /* дублирующая навигация, игнорируем */
    })
  },
  { deep: true },
)

function showToast(message: string) {
  toast.value = message
  window.setTimeout(() => {
    if (toast.value === message) toast.value = null
  }, 4000)
}

function onReset() {
  store.reset()
  showToast('Конфигурация сброшена.')
}

function onResetDependents() {
  store.resetDependents()
  showToast('Несовместимые выборы сброшены. Выберите варианты заново.')
}

function onClearHotel() {
  store.clearHotel()
  showToast('Отель и связанные с ним выборы сброшены.')
}

function onClearFlight() {
  store.clearFlight()
  showToast('Рейс сброшен.')
}

function onBudget(value: number | null) {
  store.patch({ budget: value })
}

async function onShare() {
  const url = buildShareUrl(store.config.value)
  try {
    await navigator.clipboard.writeText(url)
    showToast('Ссылка скопирована в буфер обмена.')
  } catch {
    // Clipboard API может быть недоступен, тогда ссылка остаётся в адресной строке
    router.replace({ query: Object.fromEntries(new URLSearchParams(url.split('?')[1])) })
    showToast('Ссылка обновлена в адресной строке — скопируйте её оттуда.')
  }
}

function onSave() {
  const existing = loadSavedTrips()
  const summary = buildSummary(store.config.value)
  const result = saveTrip({
    name: suggestTripName(store.config.value, existing),
    config: store.config.value,
    totalPrice: summary.prices.total,
    summaryLabel: buildSummaryLabel(),
  })
  if (result.ok) {
    showToast('Вариант сохранён. Посмотрите его на странице «Сохранённые».')
  } else {
    showToast(result.error ?? 'Не удалось сохранить вариант.')
  }
}

function buildSummaryLabel(): string {
  const d = getDestination(store.config.value.destinationId)
  const nights = nightsBetween(store.config.value.startDate, store.config.value.endDate)
  const parts = [d?.label ?? 'Направление не выбрано']
  if (nights > 0) parts.push(`${formatDayMonth(store.config.value.startDate)} — ${formatDayMonth(store.config.value.endDate)}`)
  parts.push(formatPrice(buildSummary(store.config.value).prices.total))
  return parts.join(' · ')
}

function scrollToSummary() {
  summaryOpenMobile.value = true
  window.setTimeout(() => {
    summaryRef.value?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    summaryRef.value?.querySelector<HTMLElement>('h2')?.focus?.()
  }, 60)
}

const selectedCount = computed(() => {
  const c = store.config.value
  return [
    c.destinationId,
    c.startDate && c.endDate,
    c.departureCityId,
    c.flightId,
    c.hotelId,
    c.roomTypeId && c.mealPlanId,
  ].filter(Boolean).length
})
</script>

<template>
  <div class="cfg">
    <!-- Контекстная панель возврата -->
    <div class="cfg__topbar">
      <div class="tp-container cfg__topbar-inner">
        <RouterLink :to="backLink" class="cfg__back">
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
          </svg>
          {{ backLabel }}
        </RouterLink>
        <nav class="cfg__crumbs" aria-label="Хлебные крошки">
          <RouterLink to="/">Главная</RouterLink>
          <span aria-hidden="true">/</span>
          <RouterLink to="/search">Поиск туров</RouterLink>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Конфигуратор</span>
        </nav>
      </div>
    </div>

    <div class="tp-container cfg__layout">
      <div class="cfg__main">
        <header class="cfg__header">
          <h1 class="cfg__title">Соберите поездку</h1>
          <p class="cfg__lead">
            <template v-if="destination">
              Настраиваем поездку: <strong>{{ destination.label }}</strong>. Выберите даты, транспорт и проживание —
              совместимость и стоимость пересчитываются автоматически.
            </template>
            <template v-else>
              Выберите направление и параметры поездки. Совместимость вариантов и стоимость пересчитываются
              автоматически.
            </template>
          </p>
        </header>

        <!-- Предупреждения из ссылки -->
        <div v-if="store.urlWarnings.value.length" class="cfg__notice" role="status">
          <p class="cfg__notice-title">Ссылка восстановлена не полностью</p>
          <ul class="cfg__notice-list">
            <li v-for="warning in store.urlWarnings.value" :key="warning">{{ warning }}</li>
          </ul>
          <button type="button" class="cfg__notice-close" @click="store.dismissWarnings()">
            Понятно, скрыть
          </button>
        </div>

        <!-- Баннер конфликтов -->
        <div v-if="hasConflicts" class="cfg__conflict-banner" role="alert">
          <svg viewBox="0 0 20 20" aria-hidden="true" focusable="false" class="cfg__conflict-icon">
            <path d="M10 3l7.5 13h-15L10 3z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" />
            <path d="M10 8v3.5M10 13.6h.01" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
          </svg>
          <div class="cfg__conflict-text">
            <p class="cfg__conflict-title">
              Часть выбранных вариантов стала несовместимой
            </p>
            <ul>
              <li v-for="conflict in conflicts" :key="conflict.id">{{ conflict.message }}</li>
            </ul>
            <p class="cfg__conflict-hint">
              Измените направление или даты — либо сбросьте несовместимые выборы.
            </p>
          </div>
          <button type="button" class="cfg__conflict-btn" @click="onResetDependents">
            Сбросить несовместимые
          </button>
        </div>

        <!-- Скелетон загрузки -->
        <div v-if="loading" class="cfg__skeleton" aria-busy="true" aria-live="polite">
          <span class="tp-sr-only">Загружаем варианты поездки…</span>
          <div v-for="n in 3" :key="n" class="skeleton-card">
            <div class="skeleton-line skeleton-line--title" />
            <div class="skeleton-line" />
            <div class="skeleton-line skeleton-line--short" />
          </div>
        </div>

        <div v-else class="cfg__steps">
          <StepDestination :store="store" />
          <StepDates :store="store" />
          <StepDepartureCity :store="store" />
          <StepTransport :store="store" />
          <StepHotel :store="store" />
          <StepRoomMeal :store="store" />
          <StepExtras :store="store" />
        </div>
      </div>

      <!-- Панель сводки: закреплена на десктопе -->
      <div class="cfg__aside" ref="summaryRef">
        <div class="cfg__aside-inner">
          <SummaryPanel
            :summary="store.summary.value"
            :config="store.config.value"
            @reset="onReset"
            @reset-dependents="onResetDependents"
            @clear-hotel="onClearHotel"
            @clear-flight="onClearFlight"
            @update-budget="onBudget"
            @share="onShare"
            @save="onSave"
          />
        </div>
      </div>
    </div>

    <!-- Мобильная кнопка сводки -->
    <button type="button" class="cfg__fab" @click="scrollToSummary">
      <span class="cfg__fab-count">{{ selectedCount }}/6</span>
      <span class="cfg__fab-text">
        Сводка · {{ formatPrice(store.summary.value.prices.total) }}
      </span>
      <svg viewBox="0 0 16 16" aria-hidden="true">
        <path d="M4 10l4-4 4 4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
      </svg>
    </button>

    <!-- Уведомления -->
    <div class="cfg__toast-wrap" aria-live="polite" aria-atomic="true">
      <div v-if="toast" class="cfg__toast" role="status">{{ toast }}</div>
    </div>
  </div>
</template>

<style scoped>
.cfg {
  padding-bottom: 40px;
}

.cfg__topbar {
  border-bottom: 1px solid var(--tp-line-soft);
  background: var(--tp-surface-2);
}

.cfg__topbar-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  min-height: 48px;
  flex-wrap: wrap;
}

.cfg__back {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--tp-blue);
  text-decoration: none;
  font-size: var(--tp-fs-sm);
  font-weight: 600;
}

.cfg__back svg {
  width: 16px;
  height: 16px;
}

.cfg__back:hover {
  text-decoration: underline;
}

.cfg__crumbs {
  display: flex;
  gap: 6px;
  font-size: var(--tp-fs-xs);
  color: var(--tp-ink-3);
  flex-wrap: wrap;
}

.cfg__crumbs a {
  color: var(--tp-ink-3);
  text-decoration: none;
}

.cfg__crumbs a:hover {
  color: var(--tp-blue);
  text-decoration: underline;
}

.cfg__layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 380px;
  gap: 28px;
  align-items: start;
  padding-top: 24px;
}

.cfg__header {
  margin-bottom: 18px;
}

.cfg__title {
  font-size: var(--tp-fs-xl);
  font-weight: 800;
  letter-spacing: -0.02em;
  margin-bottom: 6px;
}

.cfg__lead {
  font-size: var(--tp-fs-sm);
  color: var(--tp-ink-2);
  line-height: 1.55;
  max-width: 70ch;
}

.cfg__notice {
  border: 1px solid #f3d9a8;
  background: var(--tp-warning-bg);
  border-radius: var(--tp-radius);
  padding: 12px 14px;
  margin-bottom: 16px;
}

.cfg__notice-title {
  font-size: var(--tp-fs-sm);
  font-weight: 700;
  color: var(--tp-warning);
  margin-bottom: 6px;
}

.cfg__notice-list {
  display: grid;
  gap: 3px;
  font-size: var(--tp-fs-xs);
  color: var(--tp-ink-2);
  padding-left: 16px;
  list-style: disc;
}

.cfg__notice-close {
  margin-top: 8px;
  background: transparent;
  border: 1px solid var(--tp-warning);
  color: var(--tp-warning);
  border-radius: var(--tp-radius-sm);
  padding: 5px 11px;
  font-size: var(--tp-fs-xs);
  font-weight: 700;
  min-height: 30px;
}

.cfg__notice-close:hover {
  background: var(--tp-warning);
  color: #fff;
}

.cfg__conflict-banner {
  display: flex;
  gap: 12px;
  align-items: flex-start;
  border: 1px solid #f0c4bd;
  background: var(--tp-danger-bg);
  border-radius: var(--tp-radius);
  padding: 12px 14px;
  margin-bottom: 16px;
  flex-wrap: wrap;
}

.cfg__conflict-icon {
  width: 20px;
  height: 20px;
  color: var(--tp-danger);
  flex-shrink: 0;
  margin-top: 1px;
}

.cfg__conflict-text {
  flex: 1;
  min-width: 200px;
}

.cfg__conflict-title {
  font-size: var(--tp-fs-sm);
  font-weight: 700;
  color: var(--tp-ink);
  margin-bottom: 4px;
}

.cfg__conflict-text ul {
  display: grid;
  gap: 3px;
  font-size: var(--tp-fs-xs);
  color: var(--tp-ink-2);
  list-style: disc;
  padding-left: 16px;
}

.cfg__conflict-hint {
  font-size: var(--tp-fs-xs);
  color: var(--tp-ink-3);
  margin-top: 6px;
}

.cfg__conflict-btn {
  border: 1px solid var(--tp-danger);
  background: #fff;
  color: var(--tp-danger);
  border-radius: var(--tp-radius-sm);
  font-size: var(--tp-fs-xs);
  font-weight: 700;
  padding: 7px 12px;
  min-height: 34px;
  white-space: nowrap;
}

.cfg__conflict-btn:hover {
  background: var(--tp-danger);
  color: #fff;
}

.cfg__steps {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.cfg__aside {
  position: sticky;
  top: 16px;
}

.cfg__aside-inner {
  max-height: calc(100vh - 32px);
  overflow-y: auto;
  scrollbar-width: thin;
  border-radius: var(--tp-radius-lg);
}

.cfg__skeleton {
  display: grid;
  gap: 16px;
}

.skeleton-card {
  border: 1px solid var(--tp-line);
  border-radius: var(--tp-radius-lg);
  padding: 20px;
  display: grid;
  gap: 10px;
}

.skeleton-line {
  height: 14px;
  border-radius: 6px;
  background: linear-gradient(90deg, #eef1f6 25%, #f7f9fc 50%, #eef1f6 75%);
  background-size: 200% 100%;
  animation: shimmer 1.3s infinite;
}

.skeleton-line--title {
  height: 18px;
  width: 45%;
}

.skeleton-line--short {
  width: 60%;
}

@keyframes shimmer {
  from {
    background-position: 200% 0;
  }
  to {
    background-position: -200% 0;
  }
}

.cfg__fab {
  display: none;
  position: fixed;
  left: 12px;
  right: 12px;
  bottom: 12px;
  z-index: 60;
  align-items: center;
  gap: 10px;
  background: var(--tp-blue);
  color: #fff;
  border: 0;
  border-radius: var(--tp-radius-pill);
  padding: 13px 18px;
  box-shadow: var(--tp-shadow-lg);
  font-weight: 700;
  font-size: var(--tp-fs-sm);
}

.cfg__fab-count {
  background: rgba(255, 255, 255, 0.2);
  border-radius: var(--tp-radius-pill);
  padding: 2px 9px;
  font-size: var(--tp-fs-xs);
}

.cfg__fab-text {
  flex: 1;
  text-align: left;
}

.cfg__fab svg {
  width: 16px;
  height: 16px;
}

.cfg__toast-wrap {
  position: fixed;
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 100;
  pointer-events: none;
  width: min(440px, calc(100vw - 32px));
}

.cfg__toast {
  background: var(--tp-ink);
  color: #fff;
  border-radius: var(--tp-radius-sm);
  padding: 11px 16px;
  font-size: var(--tp-fs-sm);
  box-shadow: var(--tp-shadow-lg);
  text-align: center;
}

@media (max-width: 1080px) {
  .cfg__layout {
    grid-template-columns: minmax(0, 1fr);
    padding-bottom: 76px;
  }

  .cfg__aside {
    position: static;
    scroll-margin-top: 12px;
  }

  .cfg__aside-inner {
    max-height: none;
    overflow: visible;
  }

  .cfg__fab {
    display: flex;
  }
}

@media (max-width: 560px) {
  .cfg__title {
    font-size: 22px;
  }

  .cfg__crumbs {
    display: none;
  }
}
</style>
