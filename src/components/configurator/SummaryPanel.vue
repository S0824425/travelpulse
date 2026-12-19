<script setup lang="ts">
import { computed, ref } from 'vue'
import type { TripSummary } from '@/lib/compatibility'
import type { TripConfig } from '@/types'
import { getDestination } from '@/data/destinations'
import { formatFullDate, formatPrice, guestsLabel, nightsLabel } from '@/lib/dates'
import ProgressBar from '@/components/ui/ProgressBar.vue'

const props = defineProps<{
  summary: TripSummary
  config: TripConfig
}>()

const emit = defineEmits<{
  (e: 'reset'): void
  (e: 'reset-dependents'): void
  (e: 'clear-hotel'): void
  (e: 'clear-flight'): void
  (e: 'update-budget', value: number | null): void
  (e: 'save'): void
  (e: 'share'): void
  (e: 'toggle-breakdown'): void
}>()

const breakdownOpen = ref(true)
const destination = computed(() => getDestination(props.config.destinationId))
const hasItems = computed(() => props.summary.prices.lines.length > 0)
const isSingleGuest = computed(() => props.summary.guests === 1)

const missingLabels = computed(
  () =>
    ({
      destination: 'Направление',
      dates: 'Даты',
      departureCity: 'Город вылета',
      transport: 'Транспорт',
      hotel: 'Отель',
      room: 'Номер и питание',
      extras: 'Доп. услуги',
    }) as Record<string, string>,
)

function onBudgetInput(event: Event) {
  const raw = (event.target as HTMLInputElement).value
  if (raw.trim() === '') {
    emit('update-budget', null)
    return
  }
  const parsed = Number(raw)
  emit('update-budget', Number.isFinite(parsed) && parsed > 0 ? Math.round(parsed) : null)
}

function fixConflict(id: string) {
  if (id.startsWith('hotel')) emit('clear-hotel')
  else if (id.startsWith('flight')) emit('clear-flight')
  else emit('reset-dependents')
}
</script>

<template>
  <aside class="sum" aria-labelledby="summary-heading" role="region">
    <h2 id="summary-heading" class="sum__title">Ваш вариант поездки</h2>

    <!-- Прогресс -->
    <div class="sum__block">
      <ProgressBar :value="summary.progress.completed" :max="summary.progress.total" />
      <ul v-if="summary.missingRequired.length" class="sum__missing">
        <li v-for="item in summary.missingRequired" :key="item">
          <span class="sum__dot" aria-hidden="true" />Не заполнено: {{ missingLabels[item] }}
        </li>
      </ul>
      <p v-else class="sum__complete">Все обязательные шаги заполнены</p>
    </div>

    <!-- Сводка параметров -->
    <dl class="sum__params">
      <div class="sum__param">
        <dt>Направление</dt>
        <dd>{{ destination ? destination.label : '-' }}</dd>
      </div>
      <div class="sum__param">
        <dt>Даты</dt>
        <dd>
          <template v-if="summary.nights > 0">
            {{ formatFullDate(config.startDate) }} - {{ formatFullDate(config.endDate) }}<br />
            <span class="sum__muted">{{ nightsLabel(summary.nights) }} · {{ guestsLabel(summary.guests) }}</span>
          </template>
          <template v-else>-</template>
        </dd>
      </div>
      <div class="sum__param">
        <dt>Транспорт</dt>
        <dd>
          <template v-if="summary.flight">{{ summary.flight.airline }} · {{ summary.flight.flightNumber }}</template>
          <template v-else>-</template>
        </dd>
      </div>
      <div class="sum__param">
        <dt>Отель</dt>
        <dd>{{ summary.hotel ? summary.hotel.name : '-' }}</dd>
      </div>
      <div class="sum__param">
        <dt>Номер и питание</dt>
        <dd>
          <template v-if="summary.room || summary.mealPlan">
            {{ summary.room?.name ?? 'номер не выбран' }} · {{ summary.mealPlan?.name ?? 'питание не выбрано' }}
          </template>
          <template v-else>-</template>
        </dd>
      </div>
      <div class="sum__param">
        <dt>Доп. услуги</dt>
        <dd>
          <template v-if="summary.extras.length">
            {{ summary.extras.map((e) => e.name).join(', ') }}
          </template>
          <template v-else>-</template>
        </dd>
      </div>
    </dl>

    <!-- Конфликты -->
    <section v-if="summary.conflicts.length" class="sum__conflicts" aria-labelledby="conflicts-heading">
      <h3 id="conflicts-heading" class="sum__subtitle">
        <span class="sum__badge-count">{{ summary.conflicts.length }}</span>
        {{ summary.conflicts.length === 1 ? 'конфликт' : 'конфликта' }}
      </h3>
      <ul class="sum__conflict-list">
        <li v-for="conflict in summary.conflicts" :key="conflict.id" class="sum__conflict">
          <p class="sum__conflict-msg">{{ conflict.message }}</p>
          <p class="sum__conflict-remedy">{{ conflict.remedy }}</p>
          <button type="button" class="sum__fix" @click="fixConflict(conflict.id)">
            Сбросить выбор
          </button>
        </li>
      </ul>
      <button type="button" class="sum__fix-all" @click="emit('reset-dependents')">
        Исправить все конфликты
      </button>
    </section>

    <!-- Стоимость -->
    <section class="sum__price" aria-labelledby="price-heading">
      <div class="sum__price-head">
        <h3 id="price-heading" class="sum__subtitle">Стоимость</h3>
      </div>

      <p v-if="!hasItems" class="sum__empty">Добавьте транспорт и отель - здесь появится расчёт.</p>

      <template v-else>
        <button
          type="button"
          class="sum__breakdown-toggle"
          :aria-expanded="breakdownOpen"
          aria-controls="price-breakdown"
          @click="breakdownOpen = !breakdownOpen"
        >
          {{ breakdownOpen ? 'Скрыть' : 'Показать' }} из чего складывается цена
          <svg viewBox="0 0 16 16" aria-hidden="true" :class="{ 'is-open': breakdownOpen }">
            <path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
          </svg>
        </button>

        <ul v-show="breakdownOpen" id="price-breakdown" class="sum__lines">
          <li v-for="line in summary.prices.lines" :key="line.label" class="sum__line">
            <span class="sum__line-label">{{ line.label }}</span>
            <span class="sum__line-amount">{{ formatPrice(line.amount) }}</span>
            <span class="sum__line-detail">{{ line.detail }}</span>
          </li>
        </ul>

        <div class="sum__totals">
          <div class="sum__total-row">
            <span>За человека</span>
            <strong>{{ formatPrice(summary.prices.perPerson) }}</strong>
          </div>
          <div class="sum__total-row sum__total-row--main">
            <span>
              Итого за поездку
              <span class="sum__muted">({{ guestsLabel(summary.guests) }})</span>
            </span>
            <strong>{{ formatPrice(summary.prices.total) }}</strong>
          </div>
          <p v-if="isSingleGuest" class="sum__same-note">Для одного гостя суммы совпадают.</p>
        </div>
      </template>

      <!-- Бюджет -->
      <div class="sum__budget">
        <label for="cfg-budget">Ваш бюджет на поездку</label>
        <div class="sum__budget-input">
          <input
            id="cfg-budget"
            type="number"
            min="0"
            step="1000"
            :value="config.budget ?? ''"
            placeholder="Без ограничения"
            @input="onBudgetInput"
          />
          <span aria-hidden="true">₽</span>
        </div>
        <p v-if="summary.budgetExceeded" class="sum__budget-warning" role="alert">
          <svg viewBox="0 0 20 20" aria-hidden="true" focusable="false">
            <path d="M10 3l7.5 13h-15L10 3z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" />
            <path d="M10 8v3.5M10 13.6h.01" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
          </svg>
          Бюджет превышен на {{ formatPrice(summary.budgetOverBy) }}. Уменьшите состав поездки или
          увеличийте бюджет.
        </p>
        <p v-else-if="summary.budget !== null && hasItems" class="sum__budget-ok">
          В рамках бюджета · запас {{ formatPrice(summary.budget - summary.prices.total) }}
        </p>
      </div>
    </section>

    <!-- Действия -->
    <div class="sum__actions">
      <button type="button" class="tp-btn tp-btn--blue sum__action" @click="emit('save')">
        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <path d="M6 4h9l3 3v13H6z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" />
          <path d="M9 4v5h6V4M9 15h6" fill="none" stroke="currentColor" stroke-width="1.8" />
        </svg>
        Сохранить вариант
      </button>
      <button type="button" class="tp-btn tp-btn--ghost sum__action" @click="emit('share')">
        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <circle cx="18" cy="6" r="2.6" fill="none" stroke="currentColor" stroke-width="1.8" />
          <circle cx="6" cy="12" r="2.6" fill="none" stroke="currentColor" stroke-width="1.8" />
          <circle cx="18" cy="18" r="2.6" fill="none" stroke="currentColor" stroke-width="1.8" />
          <path d="M8.3 10.8l7.4-3.6M8.3 13.2l7.4 3.6" stroke="currentColor" stroke-width="1.8" />
        </svg>
        Поделиться ссылкой
      </button>
      <RouterLink to="/saved" class="sum__link">Сохранённые варианты →</RouterLink>
      <button type="button" class="sum__reset" @click="emit('reset')">Сбросить конфигурацию</button>
    </div>
  </aside>
</template>

<style scoped>
.sum {
  display: flex;
  flex-direction: column;
  gap: 16px;
  background: #fff;
  border: 1px solid var(--tp-line);
  border-radius: var(--tp-radius-lg);
  padding: 20px;
  box-shadow: var(--tp-shadow-sm);
}

.sum__title {
  font-size: var(--tp-fs-md);
  font-weight: 800;
  letter-spacing: -0.01em;
}

.sum__block {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.sum__missing {
  display: grid;
  gap: 3px;
  font-size: var(--tp-fs-xs);
  color: var(--tp-ink-3);
}

.sum__missing li {
  display: flex;
  align-items: center;
  gap: 6px;
}

.sum__dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--tp-orange);
  flex-shrink: 0;
}

.sum__complete {
  font-size: var(--tp-fs-xs);
  color: var(--tp-success);
  font-weight: 600;
}

.sum__params {
  display: grid;
  gap: 9px;
  padding: 14px 0;
  border-top: 1px solid var(--tp-line-soft);
  border-bottom: 1px solid var(--tp-line-soft);
  margin: 0;
}

.sum__param {
  display: grid;
  grid-template-columns: 106px 1fr;
  gap: 10px;
  font-size: var(--tp-fs-sm);
}

.sum__param dt {
  color: var(--tp-ink-3);
  font-size: var(--tp-fs-xs);
  padding-top: 1px;
}

.sum__param dd {
  margin: 0;
  color: var(--tp-ink);
  font-weight: 600;
  word-break: break-word;
}

.sum__muted {
  color: var(--tp-ink-3);
  font-weight: 500;
  font-size: var(--tp-fs-xs);
}

.sum__conflicts {
  background: var(--tp-danger-bg);
  border: 1px solid #f3cfca;
  border-radius: var(--tp-radius);
  padding: 12px;
}

.sum__subtitle {
  font-size: var(--tp-fs-sm);
  font-weight: 700;
  display: flex;
  align-items: center;
  gap: 7px;
}

.sum__badge-count {
  background: var(--tp-danger);
  color: #fff;
  font-size: 10px;
  font-weight: 800;
  border-radius: var(--tp-radius-pill);
  min-width: 17px;
  height: 17px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.sum__conflict-list {
  display: grid;
  gap: 10px;
  margin-top: 10px;
}

.sum__conflict-msg {
  font-size: var(--tp-fs-xs);
  color: var(--tp-ink);
  font-weight: 600;
  line-height: 1.4;
}

.sum__conflict-remedy {
  font-size: var(--tp-fs-xs);
  color: var(--tp-ink-2);
  margin-top: 2px;
}

.sum__fix,
.sum__fix-all {
  margin-top: 6px;
  border: 1px solid var(--tp-danger);
  background: #fff;
  color: var(--tp-danger);
  border-radius: var(--tp-radius-sm);
  font-size: var(--tp-fs-xs);
  font-weight: 700;
  padding: 6px 12px;
  min-height: 32px;
}

.sum__fix:hover,
.sum__fix-all:hover {
  background: var(--tp-danger);
  color: #fff;
}

.sum__fix-all {
  width: 100%;
  margin-top: 12px;
}

.sum__price {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.sum__price-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
}

.sum__empty {
  font-size: var(--tp-fs-sm);
  color: var(--tp-ink-3);
  background: var(--tp-surface-2);
  border-radius: var(--tp-radius-sm);
  padding: 12px;
}

.sum__breakdown-toggle {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  align-self: flex-start;
  background: transparent;
  border: 0;
  padding: 2px 0;
  color: var(--tp-blue);
  font-size: var(--tp-fs-xs);
  font-weight: 600;
}

.sum__breakdown-toggle svg {
  width: 14px;
  height: 14px;
  transition: transform 0.15s ease;
}

.sum__breakdown-toggle svg.is-open {
  transform: rotate(180deg);
}

.sum__lines {
  display: grid;
  gap: 8px;
}

.sum__line {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 2px 10px;
  font-size: var(--tp-fs-xs);
  padding-bottom: 8px;
  border-bottom: 1px dashed var(--tp-line-soft);
}

.sum__line-label {
  color: var(--tp-ink-2);
  font-weight: 600;
  line-height: 1.35;
}

.sum__line-amount {
  font-weight: 800;
  color: var(--tp-ink);
  white-space: nowrap;
}

.sum__line-detail {
  grid-column: 1 / -1;
  color: var(--tp-ink-3);
}

.sum__totals {
  display: grid;
  gap: 6px;
  background: var(--tp-surface-2);
  border-radius: var(--tp-radius);
  padding: 12px;
}

.sum__total-row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 10px;
  font-size: var(--tp-fs-sm);
  color: var(--tp-ink-2);
}

.sum__total-row strong {
  font-weight: 700;
}

.sum__total-row--main {
  font-size: var(--tp-fs-base);
  color: var(--tp-ink);
  border-top: 1px solid var(--tp-line);
  padding-top: 8px;
  margin-top: 2px;
}

.sum__total-row--main strong {
  font-size: var(--tp-fs-lg);
  font-weight: 800;
  color: var(--tp-blue);
}

.sum__same-note {
  font-size: 10px;
  color: var(--tp-ink-3);
}

.sum__budget {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.sum__budget label {
  font-size: var(--tp-fs-xs);
  font-weight: 600;
  color: var(--tp-ink-3);
}

.sum__budget-input {
  display: flex;
  align-items: center;
  gap: 6px;
  border: 1px solid var(--tp-line);
  border-radius: var(--tp-radius-sm);
  padding: 0 12px;
  background: #fff;
}

.sum__budget-input:focus-within {
  border-color: var(--tp-blue);
  box-shadow: 0 0 0 3px rgba(0, 77, 191, 0.12);
}

.sum__budget-input input {
  border: 0;
  background: transparent;
  padding: 10px 0;
  width: 100%;
  font-size: var(--tp-fs-sm);
}

.sum__budget-input input:focus {
  outline: none;
}

.sum__budget-input span {
  color: var(--tp-ink-3);
  font-size: var(--tp-fs-sm);
}

.sum__budget-warning {
  display: flex;
  gap: 6px;
  font-size: var(--tp-fs-xs);
  font-weight: 600;
  color: var(--tp-danger);
  background: var(--tp-danger-bg);
  border-radius: var(--tp-radius-sm);
  padding: 9px 10px;
  line-height: 1.4;
}

.sum__budget-warning svg {
  width: 15px;
  height: 15px;
  flex-shrink: 0;
  margin-top: 1px;
}

.sum__budget-ok {
  font-size: var(--tp-fs-xs);
  color: var(--tp-success);
  font-weight: 600;
}

.sum__actions {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding-top: 4px;
}

.sum__action {
  width: 100%;
  font-size: var(--tp-fs-sm);
  padding: 10px 16px;
  min-height: 42px;
}

.sum__action svg {
  width: 17px;
  height: 17px;
}

.sum__link {
  text-align: center;
  font-size: var(--tp-fs-xs);
  color: var(--tp-blue);
  text-decoration: none;
  font-weight: 600;
  padding: 4px;
}

.sum__link:hover {
  text-decoration: underline;
}

.sum__reset {
  background: transparent;
  border: 0;
  color: var(--tp-ink-3);
  font-size: var(--tp-fs-xs);
  font-weight: 600;
  text-decoration: underline;
  padding: 4px;
  min-height: 32px;
}

.sum__reset:hover {
  color: var(--tp-danger);
}
</style>
