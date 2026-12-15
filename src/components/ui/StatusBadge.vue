<script setup lang="ts">
import type { Status } from '@/lib/compatibility'

defineProps<{ status: Status }>()

const labels: Record<Status, string> = {
  available: 'Доступно',
  selected: 'Выбрано',
  incompatible: 'Несовместимо',
}

function labelFor(status: Status): string {
  return labels[status]
}
</script>

<template>
  <span class="badge" :class="`badge--${status}`">
    <svg v-if="status === 'selected'" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <path d="m3 8.5 3.2 3.2L13 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
    </svg>
    <svg v-else-if="status === 'incompatible'" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <path d="M4 4l8 8M12 4l-8 8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
    </svg>
    {{ labelFor(status) }}
  </span>
</template>

<style scoped>
.badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 11px;
  font-weight: 700;
  padding: 3px 9px;
  border-radius: var(--tp-radius-pill);
  white-space: nowrap;
  letter-spacing: 0.01em;
}

.badge svg {
  width: 12px;
  height: 12px;
}

.badge--available {
  background: var(--tp-blue-50);
  color: var(--tp-blue);
}

.badge--selected {
  background: var(--tp-success-bg);
  color: var(--tp-success);
}

.badge--incompatible {
  background: var(--tp-danger-bg);
  color: var(--tp-danger);
}
</style>
