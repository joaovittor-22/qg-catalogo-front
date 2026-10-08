<script setup lang="ts">
import { cn } from '~/utils/cn'
const props = withDefaults(defineProps<{ class?: string }>(), { class: '' })
</script>

<template>
  <section
    :class="
      cn(
        'rounded-[var(--radius-lg)] border border-[color-mix(in_srgb,var(--color-border),white_24%)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-sm)]',
        props.class,
      )
    "
  >
    <slot />
  </section>
</template>
