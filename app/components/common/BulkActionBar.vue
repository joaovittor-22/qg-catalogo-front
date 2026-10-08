<script setup lang="ts">
import { XIcon } from '@lucide/vue'
import { Motion } from 'motion-v'
defineProps<{ count: number }>()
defineEmits<{ clear: [] }>()
const reducedMotion = usePreferredReducedMotion()
</script>

<template>
  <Motion
    v-if="count"
    :initial="reducedMotion === 'reduce' ? false : { opacity: 0, y: 12 }"
    :animate="{ opacity: 1, y: 0 }"
    class="bulk-bar"
  >
    <strong>{{ count }} selecionado{{ count === 1 ? '' : 's' }}</strong>
    <div class="actions"><slot /></div>
    <button aria-label="Limpar seleção" @click="$emit('clear')"><XIcon :size="18" /></button>
  </Motion>
</template>

<style scoped>
.bulk-bar {
  position: sticky;
  z-index: var(--z-sticky);
  bottom: calc(5.25rem + var(--safe-bottom));
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-top: 1rem;
  border: 1px solid rgb(255 255 255/0.16);
  border-radius: 1rem;
  color: white;
  background: var(--color-foreground);
  padding: 0.7rem 0.8rem;
  box-shadow: var(--shadow-lg);
}
.actions {
  display: flex;
  flex: 1;
  flex-wrap: wrap;
  gap: 0.4rem;
}
button {
  display: grid;
  width: 2.75rem;
  height: 2.75rem;
  place-items: center;
  border-radius: 50%;
}
@media (min-width: 860px) {
  .bulk-bar {
    bottom: 1rem;
  }
}
</style>
