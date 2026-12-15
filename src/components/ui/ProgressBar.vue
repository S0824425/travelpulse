<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    /** заполнено обязательных шагов */
    value: number
    /** всего обязательных шагов */
    max: number
    /** компактный вариант */
    compact?: boolean
  }>(),
  { compact: false },
)

const percent = computed(() => (props.max > 0 ? Math.round((props.value / props.max) * 100) : 0))
</script>

<template>
  <div class="progress" :class="{ 'progress--compact': compact }">
    <div
      class="progress__track"
      role="progressbar"
      :aria-valuenow="value"
      aria-valuemin="0"
      :aria-valuemax="max"
      :aria-valuetext="`Заполнено ${value} из ${max} обязательных шагов`"
    >
      <div class="progress__fill" :style="{ width: `${percent}%` }" />
    </div>
    <p v-if="!compact" class="progress__label">
      Обязательные шаги: <strong>{{ value }} из {{ max }}</strong>
    </p>
  </div>
</template>

<style scoped>
.progress {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.progress__track {
  height: 8px;
  border-radius: var(--tp-radius-pill);
  background: var(--tp-line-soft);
  overflow: hidden;
}

.progress--compact .progress__track {
  height: 5px;
}

.progress__fill {
  height: 100%;
  background: linear-gradient(90deg, var(--tp-blue), var(--tp-blue-400));
  border-radius: inherit;
  transition: width 0.25s ease;
}

.progress__label {
  font-size: var(--tp-fs-xs);
  color: var(--tp-ink-3);
}
</style>
