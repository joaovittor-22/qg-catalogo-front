<script setup lang="ts">
withDefaults(defineProps<{ message: string; tone?: 'success' | 'danger' | 'neutral' }>(), {
  tone: 'neutral',
})
</script>

<template>
  <div
    role="status"
    aria-live="polite"
    class="fixed bottom-[calc(var(--space-4)+var(--safe-bottom))] left-1/2 z-[var(--z-toast)] w-[min(92vw,24rem)] -translate-x-1/2 rounded-[var(--radius-md)] px-4 py-3 text-sm font-medium text-white shadow-[var(--shadow-lg)]"
    :class="
      tone === 'success'
        ? 'bg-[var(--color-success)]'
        : tone === 'danger'
          ? 'bg-[var(--color-danger)]'
          : 'bg-[var(--color-foreground)]'
    "
  >
    {{ message }}
  </div>
</template>
