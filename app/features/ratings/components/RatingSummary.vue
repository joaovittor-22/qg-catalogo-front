<script setup lang="ts">
import { StarIcon } from '@lucide/vue'
import { describeCount, formatAverage, starShares } from '../ratings'
import StarRating from './StarRating.vue'

const props = defineProps<{ average?: number; total?: number; perStar?: number[] }>()
const shares = computed(() => starShares(props.perStar))
</script>

<template>
  <div class="flex items-center gap-5" data-testid="resumo-avaliacoes">
    <div class="flex-none text-center">
      <p class="font-[var(--font-display)] text-4xl font-extrabold leading-none">
        {{ formatAverage(average ?? 0) }}
      </p>
      <StarRating class="mt-2" :value="average ?? 0" />
      <p class="mt-1 text-xs text-[var(--color-muted)]">{{ describeCount(total ?? 0) }}</p>
    </div>
    <ul class="min-w-0 flex-1 space-y-1">
      <li
        v-for="share in shares"
        :key="share.stars"
        class="flex items-center gap-2 text-xs text-[var(--color-muted)]"
      >
        <span class="flex w-6 flex-none items-center gap-0.5" aria-hidden="true"
          >{{ share.stars }}<StarIcon :size="11"
        /></span>
        <span class="bar" aria-hidden="true"><span :style="{ width: `${share.percent}%` }" /></span>
        <span class="w-9 flex-none text-right" aria-hidden="true">{{ share.percent }}%</span>
        <span class="sr-only"
          >{{ share.stars }} {{ share.stars === 1 ? 'estrela' : 'estrelas' }}: {{ share.percent }}%
          das avaliações</span
        >
      </li>
    </ul>
  </div>
</template>

<style scoped>
.bar {
  height: 0.4rem;
  min-width: 0;
  flex: 1;
  overflow: hidden;
  border-radius: var(--radius-full);
  background: var(--color-surface-muted);
}
.bar span {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: #e9a820;
}
</style>
