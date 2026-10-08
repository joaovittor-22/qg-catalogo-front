<script setup lang="ts">
import { AlertTriangleIcon, RefreshCcwIcon } from '@lucide/vue'

withDefaults(defineProps<{ title?: string; description?: string }>(), {
  title: 'Não foi possível carregar',
  description: 'Tente novamente em instantes.',
})
defineEmits<{ retry: [] }>()
</script>

<template>
  <div
    role="alert"
    class="relative overflow-hidden rounded-[var(--radius-lg)] border border-[color-mix(in_srgb,var(--color-danger),white_55%)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-sm)]"
  >
    <span class="absolute inset-x-0 top-0 h-1 bg-[var(--color-danger)]" />
    <div class="flex gap-3">
      <span
        class="grid size-10 shrink-0 place-items-center rounded-full bg-[color-mix(in_srgb,var(--color-danger),white_88%)] text-[var(--color-danger)]"
        ><AlertTriangleIcon :size="20"
      /></span>
      <div>
        <h2 class="font-[var(--font-display)] text-lg font-bold">{{ title }}</h2>
        <p class="mt-1 text-sm text-[var(--color-muted)]">{{ description }}</p>
      </div>
    </div>
    <UiButton class="mt-4" variant="outline" @click="$emit('retry')"
      ><RefreshCcwIcon :size="16" />Tentar novamente</UiButton
    >
  </div>
</template>
