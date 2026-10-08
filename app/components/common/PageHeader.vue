<script setup lang="ts">
defineProps<{ eyebrow?: string; title: string; description?: string }>()
</script>

<template>
  <header class="page-header">
    <div>
      <p v-if="eyebrow" class="eyebrow">{{ eyebrow }}</p>
      <h1>{{ title }}</h1>
      <p v-if="description" class="description">{{ description }}</p>
    </div>
    <div v-if="$slots.actions" class="actions"><slot name="actions" /></div>
  </header>
</template>

<style scoped>
.page-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1.5rem;
}
h1 {
  margin-top: 0.2rem;
  font: 800 clamp(1.8rem, 4vw, 2.5rem)/1.08 var(--font-display);
  letter-spacing: -0.035em;
}
.description {
  max-width: 42rem;
  margin-top: 0.55rem;
  color: var(--color-muted);
  font-size: 0.9rem;
}
.actions {
  display: flex;
  flex: none;
  flex-wrap: wrap;
  gap: 0.5rem;
}
@media (max-width: 520px) {
  .page-header {
    flex-direction: column;
  }
  .actions {
    width: 100%;
  }
  .actions :deep(button),
  .actions :deep(a) {
    flex: 1;
  }
}
</style>
