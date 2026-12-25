<script setup lang="ts">
import { StarIcon } from '@lucide/vue'

withDefaults(defineProps<{ value: number; size?: number }>(), { size: 16 })
</script>

<template>
  <span class="stars" role="img" :aria-label="`${value} de 5 estrelas`">
    <StarIcon
      v-for="star in 5"
      :key="star"
      :size="size"
      :class="star <= Math.round(value) ? 'on' : 'off'"
      aria-hidden="true"
    />
  </span>
</template>

<style scoped>
.stars {
  display: inline-flex;
  flex: none;
  gap: 0.1rem;
}
.on {
  color: #b7791f;
  fill: #e9a820;
}
.off {
  color: #8f8a7b;
}
</style>
