<script setup lang="ts">
const year = new Date().getFullYear()

const columns = [
  {
    title: 'Путешествия',
    links: ['О нас', 'Направления', 'Горящие туры', 'Акции и скидки'],
  },
  {
    title: 'Поддержка',
    links: ['Поддержка 24/7', 'Часто задаваемые вопросы', 'Безопасность', 'Правила и условия'],
  },
]
</script>

<template>
  <footer class="ftr">
    <div class="tp-container">
      <div class="ftr__grid">
        <div class="ftr__brand">
          <p class="ftr__brand-name">TravelPulse</p>
          <p class="ftr__brand-text">
            Миллионы выгодных путешествий — сравните направления и соберите поездку под себя.
          </p>
        </div>

        <nav v-for="column in columns" :key="column.title" class="ftr__col" :aria-label="column.title">
          <p class="ftr__title">{{ column.title }}</p>
          <ul>
            <li v-for="link in column.links" :key="link">
              <span class="ftr__link">{{ link }}</span>
            </li>
          </ul>
        </nav>

        <div class="ftr__col">
          <RouterLink to="/configure" class="ftr__cta">Собрать поездку</RouterLink>
        </div>
      </div>

      <div class="ftr__bottom">
        <p>TravelPulse © 2005–{{ year }}</p>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.ftr {
  background: var(--tp-blue);
  color: #fff;
  padding: 40px 0 26px;
  margin-top: 48px;
}

.ftr__grid {
  display: grid;
  grid-template-columns: 1.6fr 1fr 1fr 1.2fr;
  gap: 32px;
}

.ftr__brand-name {
  font-size: 20px;
  font-weight: 800;
  letter-spacing: -0.02em;
  margin-bottom: 8px;
}

.ftr__brand-text {
  font-size: var(--tp-fs-sm);
  color: rgba(255, 255, 255, 0.78);
  max-width: 34ch;
}

.ftr__title {
  font-size: var(--tp-fs-sm);
  font-weight: 700;
  margin-bottom: 12px;
}

.ftr__col ul {
  display: grid;
  gap: 8px;
}

.ftr__link,
.ftr__note {
  font-size: var(--tp-fs-sm);
  color: rgba(255, 255, 255, 0.78);
}

.ftr__cta {
  display: inline-block;
  margin-top: 12px;
  background: var(--tp-orange);
  color: #fff;
  text-decoration: none;
  font-weight: 600;
  font-size: var(--tp-fs-sm);
  padding: 9px 18px;
  border-radius: var(--tp-radius-pill);
}

.ftr__cta:hover {
  background: var(--tp-orange-600);
}

.ftr__bottom {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
  margin-top: 32px;
  padding-top: 18px;
  border-top: 1px solid rgba(255, 255, 255, 0.2);
  font-size: var(--tp-fs-xs);
  color: rgba(255, 255, 255, 0.7);
}

@media (max-width: 860px) {
  .ftr__grid {
    grid-template-columns: 1fr 1fr;
    gap: 24px;
  }

  .ftr__brand {
    grid-column: 1 / -1;
  }
}

@media (max-width: 520px) {
  .ftr__grid {
    grid-template-columns: 1fr;
  }
}
</style>
