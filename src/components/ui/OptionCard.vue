<script setup lang="ts">
import type { OptionState } from '@/lib/compatibility'

const props = withDefaults(
  defineProps<{
    state: OptionState
    /** одиночный или множественный выбор */
    control?: 'radio' | 'checkbox'
    /** группа радиокнопок, нужна для одиночного выбора */
    name?: string
    label: string
  }>(),
  { control: 'radio' },
)

const emit = defineEmits<{ (e: 'select'): void }>()

function onClick() {
  // недоступный вариант остаётся видимым ради причины, но не выбирается
  if (props.state.status === 'incompatible') return
  emit('select')
}
</script>

<template>
  <div
    class="opt"
    :class="{
      'opt--selected': state.status === 'selected',
      'opt--disabled': state.status === 'incompatible',
    }"
  >
    <button
      type="button"
      class="opt__surface"
      :role="control === 'radio' ? 'radio' : 'checkbox'"
      :aria-checked="state.status === 'selected'"
      :aria-disabled="state.status === 'incompatible'"
      :tabindex="state.status === 'incompatible' ? -1 : 0"
      @click="onClick"
    >
      <span class="opt__marker" :class="control === 'checkbox' ? 'opt__marker--box' : 'opt__marker--dot'" aria-hidden="true">
        <span v-if="state.status === 'selected'" class="opt__marker-inner" />
        <svg v-else-if="state.status === 'incompatible'" viewBox="0 0 16 16">
          <path d="M4 4l8 8M12 4l-8 8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
        </svg>
      </span>

      <span class="opt__content">
        <span class="opt__head">
          <span class="opt__title">
            {{ label }}
            <span class="tp-sr-only">
              {{ state.status === 'incompatible' ? ' — недоступно' : state.status === 'selected' ? ' — выбрано' : '' }}
            </span>
          </span>
          <slot name="aside" />
        </span>
        <span v-if="$slots.default" class="opt__body">
          <slot />
        </span>
        <span v-if="state.status === 'incompatible' && state.reason" class="opt__reason">
          <svg viewBox="0 0 20 20" aria-hidden="true" focusable="false">
            <circle cx="10" cy="10" r="8" fill="none" stroke="currentColor" stroke-width="1.6" />
            <path d="M10 6v5M10 14h.01" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
          </svg>
          {{ state.reason }}
        </span>
      </span>
    </button>
    <div v-if="$slots.footer" class="opt__footer">
      <slot name="footer" />
    </div>
  </div>
</template>

<style scoped>
.opt {
  border: 1px solid var(--tp-line);
  border-radius: var(--tp-radius);
  background: #fff;
  transition:
    border-color 0.15s ease,
    box-shadow 0.15s ease,
    background-color 0.15s ease;
  overflow: hidden;
}

.opt:hover:not(.opt--disabled) {
  border-color: var(--tp-blue-400);
  box-shadow: var(--tp-shadow-sm);
}

.opt--selected {
  border-color: var(--tp-blue);
  box-shadow: 0 0 0 2px rgba(0, 77, 191, 0.16);
  background: #fbfdff;
}

.opt--disabled {
  background: var(--tp-surface-2);
  border-style: dashed;
}

.opt__surface {
  display: flex;
  gap: 12px;
  width: 100%;
  background: transparent;
  border: 0;
  text-align: left;
  padding: 14px;
  color: inherit;
  align-items: flex-start;
}

.opt--disabled .opt__surface {
  cursor: not-allowed;
}

.opt__marker {
  flex: 0 0 auto;
  width: 20px;
  height: 20px;
  border: 2px solid var(--tp-line);
  background: #fff;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin-top: 1px;
  color: var(--tp-danger);
}

.opt__marker--dot {
  border-radius: 50%;
}

.opt__marker--box {
  border-radius: 5px;
}

.opt__marker-inner {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--tp-blue);
}

.opt__marker--box .opt__marker-inner {
  border-radius: 3px;
}

.opt--selected .opt__marker {
  border-color: var(--tp-blue);
}

.opt--disabled .opt__marker {
  border-color: #c6cdd9;
}

.opt__marker svg {
  width: 13px;
  height: 13px;
}

.opt__content {
  display: flex;
  flex-direction: column;
  gap: 5px;
  min-width: 0;
  flex: 1;
}

.opt__head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
}

.opt__title {
  font-weight: 600;
  font-size: var(--tp-fs-base);
  line-height: 1.3;
  color: var(--tp-ink);
}

.opt--disabled .opt__title {
  color: var(--tp-ink-3);
}

.opt__body {
  display: block;
  font-size: var(--tp-fs-sm);
  color: var(--tp-ink-3);
  line-height: 1.45;
}

.opt__reason {
  display: flex;
  align-items: flex-start;
  gap: 6px;
  font-size: var(--tp-fs-xs);
  font-weight: 600;
  color: var(--tp-danger);
  line-height: 1.4;
  margin-top: 2px;
}

.opt__reason svg {
  width: 14px;
  height: 14px;
  flex-shrink: 0;
  margin-top: 1px;
}

.opt__footer {
  padding: 0 14px 14px 46px;
}

@media (max-width: 560px) {
  .opt__surface {
    padding: 12px;
    gap: 10px;
  }

  .opt__footer {
    padding-left: 12px;
    padding-right: 12px;
  }
}
</style>
