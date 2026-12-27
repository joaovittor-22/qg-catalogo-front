<script setup lang="ts">
import { ArrowRightIcon } from '@lucide/vue'
import { SEGMENTS, segmentCover } from '../segments'

/** `except`: na página de um tipo, os outros. */
const props = defineProps<{ except?: string }>()
const segments = computed(() => SEGMENTS.filter((segment) => segment.slug !== props.except))
</script>

<template>
  <ul class="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4" data-testid="tipos-de-loja">
    <li v-for="segment in segments" :key="segment.slug">
      <NuxtLink :to="`/para/${segment.slug}`" class="segment-card group">
        <span class="segment-cover">
          <img
            :src="segmentCover(segment)"
            alt=""
            width="600"
            height="1169"
            loading="lazy"
            decoding="async"
          />
        </span>
        <span class="flex flex-1 flex-col gap-1 p-3 sm:p-4">
          <strong
            class="flex items-center justify-between gap-2 text-base font-bold leading-tight sm:text-lg"
            >{{ segment.name }}
            <ArrowRightIcon
              :size="18"
              class="flex-none text-[var(--color-primary)] transition-transform group-hover:translate-x-1"
              aria-hidden="true"
          /></strong>
          <span class="text-sm text-[var(--color-muted)]">{{ segment.card }}</span>
        </span>
      </NuxtLink>
    </li>
  </ul>
</template>

<style scoped>
.segment-card {
  display: flex;
  height: 100%;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  background: var(--color-surface);
  transition:
    box-shadow 0.2s,
    border-color 0.2s;
}
.segment-card:hover {
  border-color: var(--color-primary);
  box-shadow: 0 12px 30px rgb(23 38 29 / 0.1);
}
.segment-cover {
  display: block;
  overflow: hidden;
  aspect-ratio: 5 / 4;
  border-bottom: 1px solid var(--color-border);
  background: var(--color-secondary);
}
.segment-cover img {
  width: 100%;
  height: auto;
}
</style>
