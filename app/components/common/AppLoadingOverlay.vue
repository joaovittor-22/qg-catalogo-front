<script setup lang="ts">
import ShoppingBagLoader from '~/features/orders/components/ShoppingBagLoader.vue'

withDefaults(defineProps<{ show: boolean; label?: string; contained?: boolean }>(), {
  label: 'Arrumando a sacola…',
  contained: false,
})
</script>

<template>
  <Transition name="loading-fade">
    <div
      v-if="show"
      class="loading-overlay"
      :data-contained="contained || undefined"
      aria-busy="true"
      role="status"
      :aria-label="label"
    >
      <div class="loading-card"><ShoppingBagLoader compact :label="label" /></div>
    </div>
  </Transition>
</template>

<style scoped>
.loading-overlay {
  position: fixed;
  z-index: var(--z-modal);
  inset: 0;
  display: grid;
  place-items: center;
  padding: 1rem;
  background: rgb(244 240 228 / 0.82);
  backdrop-filter: blur(8px);
}
.loading-overlay[data-contained] {
  position: absolute;
}
.loading-card {
  width: min(100%, 22rem);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-xl);
  background: var(--color-surface);
  box-shadow: var(--shadow-lg);
}
.loading-fade-enter-active,
.loading-fade-leave-active {
  transition: opacity 180ms ease;
}
.loading-fade-enter-from,
.loading-fade-leave-to {
  opacity: 0;
}
</style>
