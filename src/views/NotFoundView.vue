<template>
  <div class="tp-container nf">
    <h1 class="nf__title">Страница не найдена</h1>
    <p class="nf__text">
      Возможно, ссылка устарела. Вернитесь на главную или соберите поездку в конфигураторе.
    </p>
    <div class="nf__actions">
      <RouterLink to="/" class="tp-btn tp-btn--blue">На главную</RouterLink>
      <RouterLink to="/configure" class="tp-btn tp-btn--ghost">Конфигуратор</RouterLink>
    </div>
  </div>
</template>

<style scoped>
.nf {
  padding: 80px 24px;
  text-align: center;
}

.nf__title {
  font-size: var(--tp-fs-xl);
  font-weight: 800;
  margin-bottom: 10px;
}

.nf__text {
  font-size: var(--tp-fs-sm);
  color: var(--tp-ink-3);
  margin-bottom: 22px;
}

.nf__actions {
  display: flex;
  gap: 10px;
  justify-content: center;
  flex-wrap: wrap;
}
</style>
