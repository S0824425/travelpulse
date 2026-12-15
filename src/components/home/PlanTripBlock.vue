<script setup lang="ts">
import { ref } from 'vue'

const tabs = ['Регион', 'Страна', 'Аэропорт', 'Город'] as const
type Tab = (typeof tabs)[number]

const activeTab = ref<Tab>('Регион')

const columns: Record<Tab, string[]> = {
  Регион: [
    'Диснейленд Париж: туры в Париж с вылетом из Иркутска',
    'Колизей: туры в Рим с вылетом из Иркутска',
    'Лучшие отели Бали',
    'Ольхон: туры выходного дня',
  ],
  Страна: [
    'Белые ночи Санкт-Петербурга',
    'Выходные в Карелии',
    'Летние туры в Грецию',
    'Лучшие пляжи Таиланда',
  ],
  Аэропорт: [
    'Рейсы Иркутск (IKT) — Москва',
    'Белые ночи Санкт-Петербурга',
    'Выходные в Казани',
    'Туры в Дубай из Москвы',
  ],
  Город: [
    'Москва: гид по столице',
    'Иркутск: ворота Байкала',
    'Екатеринбург: конструктивизм',
    'Новосибирск: сибирский мегаполис',
  ],
}
</script>

<template>
  <section class="tp-section plan" aria-labelledby="plan-heading">
    <div class="tp-container">
      <h2 id="plan-heading" class="tp-section__title plan__heading">Начните планировать поездку</h2>

      <div class="plan__tabs" role="tablist" aria-label="Категория вдохновения">
        <button
          v-for="tab in tabs"
          :id="`tab-${tab}`"
          :key="tab"
          type="button"
          role="tab"
          class="plan__tab"
          :class="{ 'plan__tab--active': activeTab === tab }"
          :aria-selected="activeTab === tab"
          :aria-controls="`panel-${tab}`"
          @click="activeTab = tab"
        >
          {{ tab }}
        </button>
      </div>

      <div
        v-for="tab in tabs"
        v-show="activeTab === tab"
        :id="`panel-${tab}`"
        :key="tab"
        class="plan__panel"
        role="tabpanel"
        :aria-labelledby="`tab-${tab}`"
      >
        <ul class="plan__col">
          <li v-for="item in columns[tab]" :key="item">
            <RouterLink
              :to="{ name: 'search', query: { q: item.split(':')[0] } }"
              class="plan__link"
            >
              {{ item }}
            </RouterLink>
          </li>
        </ul>
      </div>
    </div>
  </section>
</template>

<style scoped>
.plan {
  background: var(--tp-surface-2);
  border-top: 1px solid var(--tp-line-soft);
  border-bottom: 1px solid var(--tp-line-soft);
}

.plan__heading {
  margin-bottom: 18px;
}

.plan__tabs {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  margin-bottom: 18px;
}

.plan__tab {
  border: 1px solid var(--tp-line);
  background: #fff;
  color: var(--tp-ink-2);
  border-radius: var(--tp-radius-pill);
  padding: 7px 18px;
  font-size: var(--tp-fs-sm);
  font-weight: 600;
  min-height: 36px;
}

.plan__tab:hover {
  border-color: var(--tp-blue-400);
  color: var(--tp-blue);
}

.plan__tab--active {
  background: var(--tp-blue);
  border-color: var(--tp-blue);
  color: #fff;
}

.plan__panel {
  padding-top: 2px;
}

.plan__col {
  display: grid;
  gap: 10px;
}

.plan__link {
  color: var(--tp-ink-2);
  text-decoration: none;
  font-size: var(--tp-fs-sm);
  line-height: 1.45;
}

.plan__link:hover {
  color: var(--tp-blue);
  text-decoration: underline;
}
</style>
