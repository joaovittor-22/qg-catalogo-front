<script setup lang="ts">
import { useVisitCount } from '~/features/usage/usage'

useVisitCount()
</script>

<template>
  <div class="storefront-shell min-h-dvh pt-[var(--safe-top)]">
    <main
      class="storefront-canvas mx-auto min-h-dvh w-full max-w-[var(--content-width)] px-[max(var(--gutter-mobile),var(--safe-left))] pb-[calc(var(--space-8)+var(--safe-bottom))] sm:px-[var(--gutter-desktop)]"
    >
      <slot />
    </main>
  </div>
</template>

<style scoped>
.storefront-shell {
  background:
    linear-gradient(90deg, transparent 0 49%, rgb(255 255 255 / 0.15) 49% 51%, transparent 51%),
    var(--color-background);
}
.storefront-canvas {
  position: relative;
  overflow-x: clip;
  background: var(--color-surface);
  box-shadow:
    0 0 0 1px rgb(23 38 29 / 0.05),
    0 20px 70px rgb(23 38 29 / 0.13);
}
.storefront-canvas::before {
  position: absolute;
  z-index: 0;
  inset: 0;
  pointer-events: none;
  content: '';
  opacity: 0.28;
  background-image: radial-gradient(rgb(21 92 59 / 0.12) 0.55px, transparent 0.55px);
  background-size: 9px 9px;
  mask-image: linear-gradient(to bottom, black, transparent 24rem);
}
.storefront-canvas :deep(> *) {
  position: relative;
  z-index: 1;
}
</style>
