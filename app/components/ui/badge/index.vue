<script setup lang="ts">
import { cn } from '~/utils/cn'

const props = withDefaults(
  defineProps<{ tone?: 'neutral' | 'success' | 'warning' | 'danger'; class?: string }>(),
  {
    tone: 'neutral',
    class: '',
  },
)
</script>

<template>
  <span
    :class="
      cn(
        'inline-flex items-center rounded-[var(--radius-full)] px-2.5 py-1 text-xs font-semibold',
        {
          'bg-[var(--color-surface-muted)] text-[var(--color-foreground)]': tone === 'neutral',
          'bg-[color-mix(in_srgb,var(--color-success),white_86%)] text-[var(--color-success)]':
            tone === 'success',
          'bg-[color-mix(in_srgb,var(--color-warning),white_86%)] text-[var(--color-warning)]':
            tone === 'warning',
          'bg-[color-mix(in_srgb,var(--color-danger),white_88%)] text-[var(--color-danger)]':
            tone === 'danger',
        },
        props.class,
      )
    "
    ><slot
  /></span>
</template>
