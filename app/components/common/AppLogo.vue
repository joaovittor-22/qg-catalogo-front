<script setup lang="ts">
import { ShoppingBasketIcon } from '@lucide/vue'

withDefaults(defineProps<{ compact?: boolean }>(), { compact: false })
</script>

<template>
  <NuxtLink
    to="/"
    class="inline-flex min-h-11 items-center gap-2 font-[var(--font-display)] font-bold"
    :aria-label="`${BRAND} — início`"
  >
    <span
      class="grid size-9 place-items-center rounded-[var(--radius-md)] bg-[var(--color-primary)] text-white"
      aria-hidden="true"
      ><ShoppingBasketIcon :size="20"
    /></span>
    <span v-if="!compact">{{ BRAND }}</span>
  </NuxtLink>
</template>
