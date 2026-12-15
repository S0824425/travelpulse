<script setup lang="ts">
withDefaults(defineProps<{ size?: number }>(), { size: 34 })
</script>

<template>
  <span class="logo">
    <svg :width="size" :height="size" viewBox="0 0 40 40" role="img" aria-hidden="true" focusable="false">
      <circle cx="20" cy="20" r="19" fill="#fff" />
      <path
        d="M9 24.5c3.6-1.6 6.6-1.2 9.2.8 2.3 1.8 5 2.1 8 .9"
        fill="none"
        stroke="#004DBF"
        stroke-width="2.6"
        stroke-linecap="round"
      />
      <path
        d="M10.4 18.2c2.8-1.2 5-.9 6.8.6 1.7 1.4 3.7 1.6 6 .7"
        fill="none"
        stroke="#004DBF"
        stroke-width="2.6"
        stroke-linecap="round"
        opacity="0.55"
      />
      <circle cx="27.4" cy="12.6" r="3.6" fill="#FD7E15" />
    </svg>
    <span class="logo__text">
      <span class="logo__travel">Travel</span>
      <span class="logo__pulse">Pulse</span>
    </span>
  </span>
</template>

<style scoped>
.logo {
  display: inline-flex;
  align-items: center;
  gap: 9px;
}

.logo__text {
  display: flex;
  flex-direction: column;
  line-height: 1.02;
  font-weight: 800;
  font-size: 17px;
  letter-spacing: -0.02em;
}

.logo__travel {
  color: #fff;
}

.logo__pulse {
  color: #ffd7b8;
}

@media (max-width: 560px) {
  .logo__text {
    font-size: 15px;
  }
}
</style>
