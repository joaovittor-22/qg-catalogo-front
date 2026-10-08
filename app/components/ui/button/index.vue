<script setup lang="ts">
import { computed } from 'vue'
import { cn } from '~/utils/cn'

const props = withDefaults(
  defineProps<{
    variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger'
    size?: 'sm' | 'md' | 'lg' | 'icon'
    type?: 'button' | 'submit' | 'reset'
    disabled?: boolean
    class?: string
  }>(),
  { variant: 'primary', size: 'md', type: 'button', disabled: false, class: '' },
)

const classes = computed(() =>
  cn(
    'inline-flex min-h-11 items-center justify-center gap-2 rounded-[var(--radius-md)] px-4 font-bold shadow-[0_2px_0_rgb(23_38_29/.12)] transition-all duration-[var(--duration-fast)] hover:-translate-y-0.5 active:translate-y-0 active:scale-[.98] disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none',
    {
      'bg-[var(--color-primary)] text-[var(--color-primary-foreground)] hover:bg-[var(--color-primary-hover)]':
        props.variant === 'primary',
      'bg-[var(--color-secondary)] text-[var(--color-primary)] hover:bg-[var(--color-surface-muted)]':
        props.variant === 'secondary',
      'border border-[var(--color-border)] bg-[var(--color-surface)] hover:bg-[var(--color-surface-muted)]':
        props.variant === 'outline',
      'shadow-none hover:bg-[var(--color-surface-muted)]': props.variant === 'ghost',
      'bg-[var(--color-danger)] text-white': props.variant === 'danger',
      'min-h-11 px-3 text-sm': props.size === 'sm',
      'min-h-12 px-6': props.size === 'lg',
      'size-11 p-0': props.size === 'icon',
    },
    props.class,
  ),
)
</script>

<template>
  <button :type="type" :disabled="disabled" :class="classes">
    <slot />
  </button>
</template>
