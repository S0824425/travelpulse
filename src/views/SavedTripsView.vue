<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import type { SavedTrip } from '@/lib/tripStorage'
import { deleteSavedTrip, loadSavedTrips, renameSavedTrip } from '@/lib/tripStorage'
import { buildSummary } from '@/lib/compatibility'
import { getDestination } from '@/data/destinations'
import { useRouter } from 'vue-router'
import { formatFullDate, formatPrice, nightsBetween } from '@/lib/dates'

const router = useRouter()

const trips = ref<SavedTrip[]>([])
const compared = ref<string[]>([])
const editingId = ref<string | null>(null)
const editingName = ref('')
const message = ref<string | null>(null)

onMounted(() => {
  trips.value = loadSavedTrips()
})

const comparedTrips = computed(() =>
  trips.value.filter((trip) => compared.value.includes(trip.id)),
)

const summaries = computed(() =>
  comparedTrips.value.map((trip) => ({
    trip,
    summary: buildSummary(trip.config),
    destination: getDestination(trip.config.destinationId),
    nights: nightsBetween(trip.config.startDate, trip.config.endDate),
  })),
)

const cheapestId = computed(() => {
  if (summaries.value.length < 2) return null
  return summaries.value.reduce((min, cur) =>
    cur.summary.prices.total < min.summary.prices.total ? cur : min,
  ).trip.id
})

function toggleCompare(id: string) {
  if (compared.value.includes(id)) {
    compared.value = compared.value.filter((x) => x !== id)
  } else if (compared.value.length < 3) {
    compared.value = [...compared.value, id]
  } else {
    flash('Можно сравнивать не более трёх вариантов.')
  }
}

function flash(text: string) {
  message.value = text
  window.setTimeout(() => {
    if (message.value === text) message.value = null
  }, 3500)
}

function remove(id: string) {
  const result = deleteSavedTrip(id)
  if (result.ok) {
    trips.value = loadSavedTrips()
    compared.value = compared.value.filter((x) => x !== id)
    flash('Вариант удалён.')
  } else {
    flash(result.error ?? 'Не удалось удалить вариант.')
  }
}

function startRename(trip: SavedTrip) {
  editingId.value = trip.id
  editingName.value = trip.name
}

function confirmRename() {
  if (!editingId.value) return
  const result = renameSavedTrip(editingId.value, editingName.value)
  if (result.ok) {
    trips.value = loadSavedTrips()
    flash('Название обновлено.')
  } else {
    flash(result.error ?? 'Не удалось переименовать.')
  }
  editingId.value = null
}

function restore(trip: SavedTrip) {
  const params = new URLSearchParams()
  const c = trip.config
  if (c.destinationId) params.set('d', c.destinationId)
  if (c.startDate) params.set('from', c.startDate)
  if (c.endDate) params.set('to', c.endDate)
  if (c.departureCityId) params.set('c', c.departureCityId)
  params.set('g', String(c.guests))
  if (c.budget !== null) params.set('b', String(c.budget))
  if (c.flightId) params.set('fl', c.flightId)
  if (c.hotelId) params.set('h', c.hotelId)
  if (c.roomTypeId) params.set('r', c.roomTypeId)
  if (c.mealPlanId) params.set('m', c.mealPlanId)
  if (c.extraIds.length) params.set('ex', c.extraIds.join(','))
  return params
}

function openTrip(trip: SavedTrip) {
  router.push({ name: 'configure', query: Object.fromEntries(restore(trip)) })
}
</script>

<template>
  <div class="saved">
    <div class="tp-container">
      <header class="saved__head">
        <h1 class="saved__title">Сохранённые варианты</h1>
        <p class="saved__lead">
          Сравните собранные поездки по стоимости и составу. Варианты хранятся в этом браузере.
        </p>
      </header>

      <p v-if="message" class="saved__toast" role="status">{{ message }}</p>

      <div v-if="trips.length === 0" class="saved__empty">
        <h2 class="saved__empty-title">Пока нет сохранённых вариантов</h2>
        <p class="saved__empty-text">
          Соберите поездку в конфигураторе и нажмите «Сохранить вариант» — здесь появятся ваши сборки
          для сравнения.
        </p>
        <RouterLink to="/configure" class="tp-btn tp-btn--blue">Собрать поездку</RouterLink>
      </div>

      <template v-else>
        <ul class="saved__list">
          <li v-for="trip in trips" :key="trip.id" class="saved__item">
            <div class="saved__item-head">
              <form v-if="editingId === trip.id" class="saved__rename" @submit.prevent="confirmRename">
                <label :for="`rename-${trip.id}`" class="tp-sr-only">Новое название</label>
                <input :id="`rename-${trip.id}`" v-model="editingName" type="text" maxlength="60" />
                <button type="submit" class="saved__mini-btn">OK</button>
                <button type="button" class="saved__mini-btn saved__mini-btn--quiet" @click="editingId = null">
                  Отмена
                </button>
              </form>
              <h2 v-else class="saved__name">{{ trip.name }}</h2>

              <label class="saved__compare">
                <input
                  type="checkbox"
                  :checked="compared.includes(trip.id)"
                  @change="toggleCompare(trip.id)"
                />
                Сравнить
              </label>
            </div>

            <p class="saved__meta">
              {{ getDestination(trip.config.destinationId)?.label ?? 'Направление не выбрано' }}
              · {{ formatFullDate(trip.config.startDate) }} — {{ formatFullDate(trip.config.endDate) }}
              · {{ formatPrice(buildSummary(trip.config).prices.total) }}
            </p>

            <div class="saved__actions">
              <button type="button" class="tp-btn tp-btn--blue saved__btn" @click="openTrip(trip)">
                Открыть в конфигураторе
              </button>
              <button type="button" class="tp-btn tp-btn--ghost saved__btn" @click="startRename(trip)">
                Переименовать
              </button>
              <button type="button" class="saved__delete" @click="remove(trip.id)">Удалить</button>
            </div>
          </li>
        </ul>

        <!-- Сравнение -->
        <section class="compare" aria-labelledby="compare-heading">
          <h2 id="compare-heading" class="compare__title">Сравнение</h2>

          <p v-if="summaries.length === 0" class="compare__hint">
            Отметьте галочкой «Сравнить» у двух или трёх вариантов, чтобы увидеть их рядом.
          </p>

          <div v-else class="compare__scroll">
            <table class="compare__table">
              <caption class="tp-sr-only">
                Сравнение сохранённых вариантов поездки
              </caption>
              <thead>
                <tr>
                  <th scope="col">Параметр</th>
                  <th v-for="item in summaries" :key="item.trip.id" scope="col">
                    {{ item.trip.name }}
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row">Направление</th>
                  <td v-for="item in summaries" :key="item.trip.id">
                    {{ item.destination?.label ?? '—' }}
                  </td>
                </tr>
                <tr>
                  <th scope="row">Даты</th>
                  <td v-for="item in summaries" :key="item.trip.id">
                    {{ formatFullDate(item.trip.config.startDate) }} —
                    {{ formatFullDate(item.trip.config.endDate) }}
                  </td>
                </tr>
                <tr>
                  <th scope="row">Ночей</th>
                  <td v-for="item in summaries" :key="item.trip.id">{{ item.nights }}</td>
                </tr>
                <tr>
                  <th scope="row">Гостей</th>
                  <td v-for="item in summaries" :key="item.trip.id">{{ item.trip.config.guests }}</td>
                </tr>
                <tr>
                  <th scope="row">Отель</th>
                  <td v-for="item in summaries" :key="item.trip.id">
                    {{ item.summary.hotel?.name ?? '—' }}
                  </td>
                </tr>
                <tr>
                  <th scope="row">Транспорт</th>
                  <td v-for="item in summaries" :key="item.trip.id">
                    {{ item.summary.flight ? `${item.summary.flight.airline} · ${item.summary.flight.flightNumber}` : '—' }}
                  </td>
                </tr>
                <tr>
                  <th scope="row">Номер и питание</th>
                  <td v-for="item in summaries" :key="item.trip.id">
                    {{ item.summary.room?.name ?? '—' }} · {{ item.summary.mealPlan?.name ?? '—' }}
                  </td>
                </tr>
                <tr>
                  <th scope="row">Доп. услуги</th>
                  <td v-for="item in summaries" :key="item.trip.id">
                    {{ item.summary.extras.length ? item.summary.extras.map((e) => e.name).join(', ') : '—' }}
                  </td>
                </tr>
                <tr>
                  <th scope="row">Заполнено шагов</th>
                  <td v-for="item in summaries" :key="item.trip.id">
                    {{ item.summary.progress.completed }} из {{ item.summary.progress.total }}
                  </td>
                </tr>
                <tr>
                  <th scope="row">Конфликты</th>
                  <td v-for="item in summaries" :key="item.trip.id">
                    <span v-if="item.summary.conflicts.length" class="compare__warn">
                      {{ item.summary.conflicts.length }}
                    </span>
                    <span v-else>Нет</span>
                  </td>
                </tr>
                <tr class="compare__total">
                  <th scope="row">Итого за поездку</th>
                  <td v-for="item in summaries" :key="item.trip.id">
                    <strong>{{ formatPrice(item.summary.prices.total) }}</strong>
                    <span v-if="cheapestId === item.trip.id" class="compare__best">дешевле</span>
                  </td>
                </tr>
                <tr>
                  <th scope="row">За человека</th>
                  <td v-for="item in summaries" :key="item.trip.id">
                    {{ formatPrice(item.summary.prices.perPerson) }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </template>
    </div>
  </div>
</template>

<style scoped>
.saved {
  padding: 26px 0 40px;
}

.saved__title {
  font-size: var(--tp-fs-xl);
  font-weight: 800;
  letter-spacing: -0.02em;
}

.saved__lead {
  font-size: var(--tp-fs-sm);
  color: var(--tp-ink-2);
  margin-top: 6px;
  max-width: 68ch;
}

.saved__head {
  margin-bottom: 22px;
}

.saved__toast {
  background: var(--tp-ink);
  color: #fff;
  font-size: var(--tp-fs-sm);
  border-radius: var(--tp-radius-sm);
  padding: 10px 14px;
  margin-bottom: 16px;
}

.saved__empty {
  text-align: center;
  border: 1px dashed var(--tp-line);
  border-radius: var(--tp-radius-lg);
  padding: 50px 20px;
  background: var(--tp-surface-2);
}

.saved__empty-title {
  font-size: var(--tp-fs-md);
  font-weight: 700;
  margin-bottom: 8px;
}

.saved__empty-text {
  font-size: var(--tp-fs-sm);
  color: var(--tp-ink-3);
  max-width: 52ch;
  margin: 0 auto 18px;
}

.saved__list {
  display: grid;
  gap: 12px;
  margin-bottom: 30px;
}

.saved__item {
  border: 1px solid var(--tp-line);
  border-radius: var(--tp-radius);
  padding: 16px;
  background: #fff;
}

.saved__item-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}

.saved__name {
  font-size: var(--tp-fs-base);
  font-weight: 700;
}

.saved__compare {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  font-size: var(--tp-fs-xs);
  font-weight: 600;
  color: var(--tp-ink-2);
  cursor: pointer;
  padding: 6px 10px;
  border-radius: var(--tp-radius-pill);
  border: 1px solid var(--tp-line);
}

.saved__compare input {
  width: 16px;
  height: 16px;
  accent-color: var(--tp-blue);
}

.saved__meta {
  font-size: var(--tp-fs-xs);
  color: var(--tp-ink-3);
  margin-top: 6px;
}

.saved__actions {
  display: flex;
  gap: 8px;
  margin-top: 12px;
  flex-wrap: wrap;
  align-items: center;
}

.saved__btn {
  font-size: var(--tp-fs-xs);
  padding: 8px 14px;
  min-height: 36px;
}

.saved__delete {
  background: transparent;
  border: 0;
  color: var(--tp-ink-3);
  font-size: var(--tp-fs-xs);
  font-weight: 600;
  text-decoration: underline;
  padding: 8px;
  min-height: 36px;
}

.saved__delete:hover {
  color: var(--tp-danger);
}

.saved__rename {
  display: flex;
  gap: 6px;
  align-items: center;
  flex-wrap: wrap;
}

.saved__rename input {
  border: 1px solid var(--tp-line);
  border-radius: var(--tp-radius-sm);
  padding: 8px 10px;
  font-size: var(--tp-fs-sm);
  min-height: 36px;
}

.saved__mini-btn {
  border: 1px solid var(--tp-blue);
  background: var(--tp-blue);
  color: #fff;
  border-radius: var(--tp-radius-sm);
  padding: 7px 12px;
  font-size: var(--tp-fs-xs);
  font-weight: 700;
  min-height: 34px;
}

.saved__mini-btn--quiet {
  background: #fff;
  color: var(--tp-ink-3);
  border-color: var(--tp-line);
}

.compare__title {
  font-size: var(--tp-fs-md);
  font-weight: 800;
  margin-bottom: 12px;
}

.compare__hint {
  font-size: var(--tp-fs-sm);
  color: var(--tp-ink-3);
  background: var(--tp-surface-2);
  border-radius: var(--tp-radius);
  padding: 16px;
}

.compare__scroll {
  overflow-x: auto;
  border: 1px solid var(--tp-line);
  border-radius: var(--tp-radius);
}

.compare__table {
  width: 100%;
  border-collapse: collapse;
  font-size: var(--tp-fs-sm);
  min-width: 560px;
}

.compare__table th,
.compare__table td {
  text-align: left;
  padding: 11px 14px;
  border-bottom: 1px solid var(--tp-line-soft);
  vertical-align: top;
}

.compare__table thead th {
  background: var(--tp-surface-2);
  font-size: var(--tp-fs-xs);
  font-weight: 700;
  color: var(--tp-ink-2);
}

.compare__table tbody th {
  font-size: var(--tp-fs-xs);
  font-weight: 600;
  color: var(--tp-ink-3);
  white-space: nowrap;
}

.compare__total td strong {
  font-size: var(--tp-fs-md);
  color: var(--tp-blue);
}

.compare__best {
  display: inline-block;
  margin-left: 6px;
  font-size: 10px;
  font-weight: 700;
  background: var(--tp-success-bg);
  color: var(--tp-success);
  border-radius: var(--tp-radius-pill);
  padding: 2px 8px;
  vertical-align: middle;
}

.compare__warn {
  color: var(--tp-danger);
  font-weight: 700;
}
</style>
