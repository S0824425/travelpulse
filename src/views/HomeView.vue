<script setup lang="ts">
import HeroSearch from '@/components/home/HeroSearch.vue'
import PopularCarousel from '@/components/home/PopularCarousel.vue'
import TourCard from '@/components/tour/TourCard.vue'
import PlanTripBlock from '@/components/home/PlanTripBlock.vue'
import { destinations } from '@/data/destinations'
</script>

<template>
  <div>
    <HeroSearch />

    <PopularCarousel />

    <section class="tp-section tours" aria-labelledby="tours-heading">
      <div class="tp-container">
        <div class="tp-section__head">
          <h2 id="tours-heading" class="tp-section__title">Найти популярные туры</h2>
          <RouterLink to="/search" class="tp-link">Смотреть все</RouterLink>
        </div>

        <ul class="tours__grid">
          <li v-for="destination in destinations" :key="destination.id" :id="`tour-${destination.id}`" class="tours__item">
            <TourCard :destination="destination" />
          </li>
        </ul>
      </div>
    </section>

    <PlanTripBlock />
  </div>
</template>

<style scoped>
.tours {
  padding-top: 8px;
}

.tours__grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 22px;
}

@media (max-width: 1024px) {
  .tours__grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 620px) {
  .tours__grid {
    grid-template-columns: minmax(0, 1fr);
    gap: 16px;
  }
}
</style>
