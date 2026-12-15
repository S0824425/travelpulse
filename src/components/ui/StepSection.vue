<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    /** номер шага */
    index: number
    title: string
    /** обязательная категория */
    required?: boolean
    /** категория заполнена */
    complete?: boolean
    /** в категории есть конфликт */
    conflicted?: boolean
    description?: string
  }>(),
  { required: false, complete: false, conflicted: false, description: '' },
)

const statusLabel = computed(() => {
  if (props.conflicted) return 'Требует внимания'
  if (!props.required) return props.complete ? 'Заполнено' : 'Необязательно'
  return props.complete ? 'Готово' : 'Обязательно'
})
</script>

<template>
  <section
    :id="`step-${index}`"
    class="step"
    :class="{ 'step--complete': complete, 'step--conflict': conflicted }"
    :aria-labelledby="`step-${index}-title`"
  >
    <header class="step__head">
      <span class="step__index" aria-hidden="true">{{ index }}</span>
      <div class="step__titles">
        <h2 :id="`step-${index}-title`" class="step__title">
          {{ title }}
        </h2>
        <p v-if="description" class="step__desc">{{ description }}</p>
      </div>
      <span class="step__status" :class="`step__status--${conflicted ? 'conflict' : complete ? 'done' : required ? 'required' : 'optional'}`">
        {{ statusLabel }}
      </span>
    </header>

    <div class="step__body">
      <slot />
    </div>
  </section>
</template>

<style scoped>
.step {
  border: 1px solid var(--tp-line);
  border-radius: var(--tp-radius-lg);
  background: #fff;
  padding: 20px;
  scroll-margin-top: 24px;
}

.step--conflict {
  border-color: #f0c4bd;
  box-shadow: 0 0 0 2px rgba(192, 57, 43, 0.08);
}

.step__head {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  margin-bottom: 16px;
}

.step__index {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: var(--tp-blue-50);
  color: var(--tp-blue);
  font-size: var(--tp-fs-sm);
  font-weight: 800;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  margin-top: 1px;
}

.step--complete .step__index {
  background: var(--tp-success-bg);
  color: var(--tp-success);
}

.step__titles {
  flex: 1;
  min-width: 0;
}

.step__title {
  font-size: var(--tp-fs-md);
  font-weight: 700;
  line-height: 1.3;
}

.step__desc {
  font-size: var(--tp-fs-sm);
  color: var(--tp-ink-3);
  margin-top: 3px;
}

.step__status {
  font-size: 11px;
  font-weight: 700;
  padding: 4px 10px;
  border-radius: var(--tp-radius-pill);
  white-space: nowrap;
  flex-shrink: 0;
}

.step__status--done {
  background: var(--tp-success-bg);
  color: var(--tp-success);
}

.step__status--required {
  background: var(--tp-orange-50);
  color: var(--tp-orange-600);
}

.step__status--optional {
  background: var(--tp-surface-2);
  color: var(--tp-ink-3);
}

.step__status--conflict {
  background: var(--tp-danger-bg);
  color: var(--tp-danger);
}

@media (max-width: 560px) {
  .step {
    padding: 14px;
  }

  .step__head {
    flex-wrap: wrap;
  }

  .step__status {
    order: 3;
    margin-left: 40px;
  }
}
</style>
