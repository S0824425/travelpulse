import { createApp } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import App from './App.vue'
import HomeView from './views/HomeView.vue'
import './styles/base.css'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView,
      meta: { title: 'TravelPulse — миллионы выгодных путешествий' },
    },
    {
      path: '/search',
      name: 'search',
      component: () => import('./views/SearchView.vue'),
      meta: { title: 'Результаты поиска — TravelPulse' },
    },
    {
      path: '/configure',
      name: 'configure',
      component: () => import('./views/ConfiguratorView.vue'),
      meta: { title: 'Конфигуратор поездки — TravelPulse' },
    },
    {
      path: '/saved',
      name: 'saved',
      component: () => import('./views/SavedTripsView.vue'),
      meta: { title: 'Сохранённые варианты — TravelPulse' },
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: () => import('./views/NotFoundView.vue'),
      meta: { title: 'Страница не найдена — TravelPulse' },
    },
  ],
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) return savedPosition
    // конфигуратор пишет выбор в query, такие обновления не должны прокручивать страницу
    if (to.path === from.path) return false
    if (to.hash) return { el: to.hash, behavior: 'smooth' }
    return { top: 0 }
  },
})

router.afterEach((to) => {
  const title = to.meta.title
  if (typeof title === 'string') document.title = title
})

createApp(App).use(router).mount('#app')
