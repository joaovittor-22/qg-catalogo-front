<script setup lang="ts">
import { cn } from '~/utils/cn'
const props = withDefaults(defineProps<{ class?: string }>(), { class: '' })
</script>

<template>
  <div
    :class="
      cn('animate-pulse rounded-[var(--radius-md)] bg-[var(--color-surface-muted)]', props.class)
    "
    aria-hidden="true"
  />
</template>
