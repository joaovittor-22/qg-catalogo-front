<script setup lang="ts">
withDefaults(defineProps<{ title: string; description?: string }>(), { description: '' })
</script>

<template>
  <div
    class="rounded-[var(--radius-lg)] border border-dashed border-[var(--color-border)] p-8 text-center"
  >
    <h2 class="font-[var(--font-display)] text-xl font-bold">{{ title }}</h2>
    <p v-if="description" class="mt-2 text-sm text-[var(--color-muted)]">{{ description }}</p>
    <div class="mt-4"><slot /></div>
  </div>
</template>
