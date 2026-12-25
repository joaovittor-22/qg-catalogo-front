<script setup lang="ts">
import { StarIcon } from '@lucide/vue'
import { STAR_LABELS } from '../ratings'

const model = defineModel<number>({ default: 0 })
const name = useId()
</script>

<template>
  <fieldset>
    <legend class="font-bold">Sua nota</legend>
    <div class="mt-2 flex items-center">
      <label
        v-for="(label, index) in STAR_LABELS"
        :key="label"
        class="star"
        :data-on="index < model || undefined"
      >
        <input v-model="model" type="radio" class="sr-only" :name="name" :value="index + 1" />
        <StarIcon :size="36" aria-hidden="true" />
        <span class="sr-only"
          >{{ index + 1 }} {{ index ? 'estrelas' : 'estrela' }}: {{ label }}</span
        >
      </label>
    </div>
    <p class="mt-1 min-h-5 text-sm text-[var(--color-muted)]" aria-hidden="true">
      {{ STAR_LABELS[model - 1] ?? 'Toque em uma estrela' }}
    </p>
  </fieldset>
</template>

<style scoped>
.star {
  display: grid;
  width: 3rem;
  height: 3rem;
  cursor: pointer;
  place-items: center;
  border-radius: var(--radius-md);
  color: #8f8a7b;
}
.star:first-child {
  margin-left: -0.4rem;
}
.star:has(:focus-visible) {
  outline: 2px solid var(--color-primary);
}
.star[data-on] {
  color: #b7791f;
}
.star[data-on] :deep(svg) {
  fill: #e9a820;
}
</style>
