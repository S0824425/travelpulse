<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { departureCities, destinations } from '@/data/destinations'
import { addDays, todayISO } from '@/lib/dates'

const router = useRouter()

const destinationQuery = ref('')
const dateFrom = ref(addDays(todayISO(), 30))
const dateTo = ref(addDays(todayISO(), 37))
const guests = ref(2)
const departureCityId = ref('irkutsk')

const chips = ['Проект автомобиля', 'Страны', 'Аренда', 'Отели']

function submit() {
  const destination = destinations.find((d) =>
    `${d.label} ${d.city} ${d.country}`.toLowerCase().includes(destinationQuery.value.trim().toLowerCase()),
  )
  router.push({
    name: 'search',
    query: {
      q: destinationQuery.value.trim() || undefined,
      from: dateFrom.value,
      to: dateTo.value,
      guests: String(guests.value),
      departure: departureCityId.value,
      d: destination?.id,
    },
  })
}

function applyChip(chip: string) {
  destinationQuery.value = chip
}
</script>

<template>
  <section class="hero">
    <div class="tp-container">
      <div class="hero__top">
        <ul class="hero__chips" aria-label="Быстрые подборки">
          <li v-for="chip in chips" :key="chip">
            <button type="button" class="hero__chip" @click="applyChip(chip)">{{ chip }}</button>
          </li>
        </ul>
      </div>

      <h1 class="hero__title">Миллионы выгодных путешествий.<br />Один умный поиск.</h1>

      <form class="hero__panel" @submit.prevent="submit">
        <div class="hero__field hero__field--wide">
          <label for="hero-destination">Откуда / Куда</label>
          <div class="hero__input">
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path
                d="M12 21s7-5.2 7-11a7 7 0 1 0-14 0c0 5.8 7 11 7 11z"
                fill="none"
                stroke="currentColor"
                stroke-width="1.8"
              />
              <circle cx="12" cy="10" r="2.6" fill="none" stroke="currentColor" stroke-width="1.8" />
            </svg>
            <input
              id="hero-destination"
              v-model="destinationQuery"
              type="text"
              placeholder="Страна, город, отель"
              autocomplete="off"
              list="hero-destinations"
            />
            <datalist id="hero-destinations">
              <option v-for="d in destinations" :key="d.id" :value="d.label" />
            </datalist>
          </div>
        </div>

        <div class="hero__field">
          <label for="hero-from">Выберите даты</label>
          <div class="hero__input hero__input--dates">
            <input id="hero-from" v-model="dateFrom" type="date" aria-label="Дата заезда" />
            <span aria-hidden="true">—</span>
            <input v-model="dateTo" type="date" aria-label="Дата выезда" />
          </div>
        </div>

        <div class="hero__field">
          <label for="hero-guests">Кол-во гостей</label>
          <div class="hero__input">
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <circle cx="12" cy="8" r="3.4" fill="none" stroke="currentColor" stroke-width="1.8" />
              <path d="M5 20c0-3.6 3.1-5.6 7-5.6s7 2 7 5.6" fill="none" stroke="currentColor" stroke-width="1.8" />
            </svg>
            <select id="hero-guests" v-model="guests">
              <option v-for="n in 8" :key="n" :value="n">{{ n }} {{ n === 1 ? 'гость' : 'гостя' }}</option>
            </select>
          </div>
        </div>

        <div class="hero__field">
          <label for="hero-departure">Город вылета</label>
          <div class="hero__input">
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path
                d="M3 14.5 21 6l-4 9.5-3.2 1.2-1.4 4-1.6-3.6-3.4-.8z"
                fill="none"
                stroke="currentColor"
                stroke-width="1.8"
                stroke-linejoin="round"
              />
            </svg>
            <select id="hero-departure" v-model="departureCityId">
              <option v-for="city in departureCities" :key="city.id" :value="city.id">
                {{ city.name }} ({{ city.code }})
              </option>
            </select>
          </div>
        </div>

        <button type="submit" class="hero__submit">Поиск туров</button>
      </form>
    </div>
  </section>
</template>

<style scoped>
.hero {
  background: var(--tp-blue);
  color: #fff;
  padding: 18px 0 40px;
}

.hero__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 22px;
  flex-wrap: wrap;
}

.hero__chips {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.hero__chip {
  background: rgba(255, 255, 255, 0.16);
  border: 1px solid rgba(255, 255, 255, 0.28);
  color: #fff;
  border-radius: var(--tp-radius-pill);
  padding: 6px 14px;
  font-size: var(--tp-fs-xs);
  font-weight: 600;
}

.hero__chip:hover {
  background: rgba(255, 255, 255, 0.26);
}

.hero__note {
  font-size: var(--tp-fs-xs);
  color: rgba(255, 255, 255, 0.75);
}

.hero__title {
  font-size: var(--tp-fs-2xl);
  line-height: 1.15;
  font-weight: 800;
  letter-spacing: -0.02em;
  margin-bottom: 26px;
  max-width: 22ch;
}

.hero__panel {
  background: #fff;
  border-radius: var(--tp-radius-lg);
  padding: 14px;
  display: grid;
  grid-template-columns: 1.5fr 1.4fr 1fr 1fr auto;
  gap: 10px;
  align-items: end;
  box-shadow: var(--tp-shadow);
  color: var(--tp-ink);
}

.hero__field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}

.hero__field label {
  font-size: var(--tp-fs-xs);
  font-weight: 600;
  color: var(--tp-ink-3);
  padding-left: 4px;
}

.hero__input {
  display: flex;
  align-items: center;
  gap: 8px;
  border: 1px solid var(--tp-line);
  border-radius: var(--tp-radius-sm);
  padding: 0 10px;
  background: var(--tp-surface-2);
  min-height: 44px;
  min-width: 0;
}

.hero__input:focus-within {
  border-color: var(--tp-blue);
  background: #fff;
  box-shadow: 0 0 0 3px rgba(0, 77, 191, 0.12);
}

.hero__input svg {
  width: 18px;
  height: 18px;
  color: var(--tp-ink-3);
  flex-shrink: 0;
}

.hero__input input,
.hero__input select {
  border: 0;
  background: transparent;
  width: 100%;
  min-width: 0;
  padding: 10px 0;
  font-size: var(--tp-fs-sm);
}

.hero__input input:focus,
.hero__input select:focus {
  outline: none;
}

.hero__input--dates {
  gap: 4px;
}

.hero__input--dates input {
  padding: 10px 0;
}

.hero__submit {
  border: 0;
  background: var(--tp-orange);
  color: #fff;
  font-weight: 700;
  font-size: var(--tp-fs-base);
  border-radius: var(--tp-radius-sm);
  padding: 0 26px;
  min-height: 44px;
  white-space: nowrap;
}

.hero__submit:hover {
  background: var(--tp-orange-600);
}

@media (max-width: 1080px) {
  .hero__panel {
    grid-template-columns: 1fr 1fr;
  }

  .hero__field--wide {
    grid-column: 1 / -1;
  }

  .hero__submit {
    grid-column: 1 / -1;
  }
}

@media (max-width: 620px) {
  .hero__title {
    font-size: 24px;
    max-width: none;
  }

  .hero__panel {
    grid-template-columns: 1fr;
    padding: 12px;
  }
}
</style>
