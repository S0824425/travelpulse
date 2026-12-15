<script setup lang="ts">
import { ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import TravelPulseLogo from '@/components/brand/TravelPulseLogo.vue'

const router = useRouter()
const route = useRoute()
const query = ref('')
const mobileOpen = ref(false)

watch(
  () => route.query.q,
  (value) => {
    query.value = typeof value === 'string' ? value : ''
  },
  { immediate: true },
)

function submit() {
  const q = query.value.trim()
  mobileOpen.value = false
  router.push({ name: 'search', query: q ? { q } : {} })
}

function toggleMenu() {
  mobileOpen.value = !mobileOpen.value
}
</script>

<template>
  <header class="hdr">
    <div class="tp-container hdr__inner">
      <RouterLink to="/" class="hdr__logo" aria-label="TravelPulse — на главную">
        <TravelPulseLogo />
      </RouterLink>

      <form class="hdr__search" role="search" @submit.prevent="submit">
        <label for="header-search" class="tp-sr-only">Поиск туров</label>
        <svg class="hdr__search-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2" />
          <path d="m16.5 16.5 4.5 4.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
        </svg>
        <input
          id="header-search"
          v-model="query"
          type="search"
          name="q"
          placeholder="Страна, город, отель"
          autocomplete="off"
        />
        <button type="submit" class="hdr__search-btn">Поиск</button>
      </form>

      <nav class="hdr__nav" aria-label="Основная навигация">
        <RouterLink to="/saved" class="hdr__nav-link">Сохранённые</RouterLink>
        <span class="hdr__lang" aria-label="Язык интерфейса">RUS</span>
        <button type="button" class="hdr__login" disabled title="Вход недоступен в демо-версии">
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <circle cx="12" cy="8" r="4" fill="none" stroke="currentColor" stroke-width="2" />
            <path d="M4 21c0-4 3.6-6 8-6s8 2 8 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
          </svg>
          Вход
        </button>
      </nav>

      <button
        type="button"
        class="hdr__burger"
        :aria-expanded="mobileOpen"
        aria-controls="mobile-menu"
        @click="toggleMenu"
      >
        <span class="tp-sr-only">{{ mobileOpen ? 'Закрыть меню' : 'Открыть меню' }}</span>
        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <path d="M3 6h18M3 12h18M3 18h18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
        </svg>
      </button>
    </div>

    <div v-if="mobileOpen" id="mobile-menu" class="hdr__mobile">
      <RouterLink to="/" class="hdr__mobile-link" @click="mobileOpen = false">Главная</RouterLink>
      <RouterLink to="/search" class="hdr__mobile-link" @click="mobileOpen = false">Поиск туров</RouterLink>
      <RouterLink to="/saved" class="hdr__mobile-link" @click="mobileOpen = false">Сохранённые варианты</RouterLink>
    </div>
  </header>
</template>

<style scoped>
.hdr {
  background: var(--tp-blue);
  color: #fff;
}

.hdr__inner {
  display: flex;
  align-items: center;
  gap: 20px;
  height: 64px;
}

.hdr__logo {
  display: inline-flex;
  flex-shrink: 0;
  text-decoration: none;
  color: #fff;
}

.hdr__search {
  position: relative;
  display: flex;
  align-items: center;
  flex: 1 1 auto;
  max-width: 560px;
  background: #fff;
  border-radius: var(--tp-radius-pill);
  padding: 3px 3px 3px 14px;
  min-width: 0;
}

.hdr__search-icon {
  width: 18px;
  height: 18px;
  color: var(--tp-ink-3);
  flex-shrink: 0;
}

.hdr__search input {
  flex: 1 1 auto;
  min-width: 0;
  border: 0;
  background: transparent;
  padding: 8px 10px;
  font-size: var(--tp-fs-sm);
  color: var(--tp-ink);
}

.hdr__search input:focus {
  outline: none;
}

.hdr__search:focus-within {
  box-shadow: 0 0 0 3px rgba(255, 255, 255, 0.55);
}

.hdr__search input::placeholder {
  color: var(--tp-ink-3);
}

.hdr__search-btn {
  border: 0;
  background: var(--tp-orange);
  color: #fff;
  font-weight: 600;
  font-size: var(--tp-fs-sm);
  border-radius: var(--tp-radius-pill);
  padding: 8px 18px;
  flex-shrink: 0;
  min-height: 34px;
}

.hdr__search-btn:hover {
  background: var(--tp-orange-600);
}

.hdr__nav {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-left: auto;
  flex-shrink: 0;
}

.hdr__nav-link {
  color: #fff;
  text-decoration: none;
  font-size: var(--tp-fs-sm);
  font-weight: 600;
  opacity: 0.92;
  white-space: nowrap;
}

.hdr__nav-link:hover {
  opacity: 1;
  text-decoration: underline;
}

.hdr__lang {
  font-size: var(--tp-fs-sm);
  font-weight: 700;
  opacity: 0.9;
  padding: 2px 6px;
  border-radius: 6px;
  background: rgba(255, 255, 255, 0.14);
}

.hdr__login {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: transparent;
  border: 1px solid rgba(255, 255, 255, 0.4);
  color: #fff;
  border-radius: var(--tp-radius-pill);
  padding: 6px 14px;
  font-size: var(--tp-fs-sm);
  font-weight: 600;
  cursor: not-allowed;
  opacity: 0.85;
}

.hdr__login svg {
  width: 16px;
  height: 16px;
}

.hdr__burger {
  display: none;
  background: transparent;
  border: 0;
  color: #fff;
  padding: 8px;
  border-radius: 8px;
}

.hdr__burger svg {
  width: 24px;
  height: 24px;
  display: block;
}

.hdr__mobile {
  display: none;
  flex-direction: column;
  padding: 4px var(--tp-gutter) 12px;
  gap: 2px;
  border-top: 1px solid rgba(255, 255, 255, 0.18);
}

.hdr__mobile-link {
  color: #fff;
  text-decoration: none;
  padding: 12px 8px;
  border-radius: 8px;
  font-weight: 600;
}

.hdr__mobile-link:hover {
  background: rgba(255, 255, 255, 0.12);
}

@media (max-width: 860px) {
  .hdr__nav {
    display: none;
  }

  .hdr__burger {
    display: inline-flex;
  }

  .hdr__inner {
    gap: 12px;
  }

  .hdr__search {
    flex: 1 1 auto;
  }

  .hdr__mobile {
    display: flex;
  }
}

@media (max-width: 560px) {
  .hdr__inner {
    height: 58px;
    gap: 10px;
  }

  .hdr__search-btn {
    padding: 8px 14px;
    font-size: var(--tp-fs-xs);
  }
}
</style>
