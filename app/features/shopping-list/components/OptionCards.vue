<script setup lang="ts" generic="T extends string">
const value = defineModel<T>({ required: true })
defineProps<{
  legend: string
  name: string
  options: Array<{ value: T; label: string; hint: string }>
}>()
</script>

<template>
  <fieldset>
    <legend class="mb-2 font-bold">{{ legend }}</legend>
    <div class="grid grid-cols-2 gap-2">
      <label v-for="option in options" :key="option.value" class="option">
        <input v-model="value" type="radio" class="sr-only" :name="name" :value="option.value" />
        <strong>{{ option.label }}</strong>
        <span>{{ option.hint }}</span>
      </label>
    </div>
  </fieldset>
</template>

<style scoped>
.option {
  position: relative;
  display: grid;
  min-height: 2.75rem;
  align-content: start;
  gap: 0.15rem;
  cursor: pointer;
  border: 1.5px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface);
  padding: var(--space-3);
}
.option:hover {
  border-color: var(--color-primary);
}
.option:has(input:checked) {
  border-color: var(--color-primary);
  background: var(--color-secondary);
  box-shadow: inset 0 0 0 1px var(--color-primary);
}
.option:has(input:focus-visible) {
  outline: 3px solid color-mix(in srgb, var(--color-primary), transparent 55%);
  outline-offset: 2px;
}
.option strong {
  font-size: var(--text-sm);
}
.option span {
  color: var(--color-muted);
  font-size: 0.78rem;
  line-height: 1.3;
}
</style>
