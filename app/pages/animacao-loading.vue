<script setup lang="ts">
import { RotateCcwIcon } from '@lucide/vue'
import ShoppingBagLoader from '~/features/orders/components/ShoppingBagLoader.vue'

definePageMeta({ layout: false })
useHead({ title: `Animação de carregamento — ${BRAND}` })

const animationKey = ref(0)
function restart() {
  animationKey.value += 1
}
</script>

<template>
  <main class="loading-preview">
    <section class="preview-card" aria-labelledby="preview-title">
      <p class="eyebrow">Prévia do componente</p>
      <h1 id="preview-title">Sacola do mercadinho</h1>
      <p class="preview-copy">
        Esta é a mesma animação exibida durante os carregamentos da aplicação.
      </p>
      <ShoppingBagLoader :key="animationKey" label="Arrumando suas compras…" />
      <UiButton variant="outline" @click="restart"
        ><RotateCcwIcon :size="17" />Reiniciar animação</UiButton
      >
    </section>
  </main>
</template>

<style scoped>
.loading-preview {
  display: grid;
  min-height: 100dvh;
  place-items: center;
  padding: var(--space-4);
  background:
    linear-gradient(90deg, var(--color-primary) 50%, #e9cc83 50%) top / 4rem 0.75rem repeat-x,
    var(--color-background);
}
.preview-card {
  width: min(100%, 28rem);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-xl);
  background: var(--color-surface);
  padding: clamp(1.5rem, 5vw, 2.5rem);
  text-align: center;
  box-shadow: var(--shadow-lg);
}
h1 {
  margin-top: var(--space-2);
  font: 800 clamp(1.8rem, 7vw, 2.5rem) var(--font-display);
  letter-spacing: -0.03em;
}
.preview-copy {
  margin: var(--space-2) auto 0;
  color: var(--color-muted);
  font-size: var(--text-sm);
}
</style>
