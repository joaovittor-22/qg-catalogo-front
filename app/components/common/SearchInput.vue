<script setup lang="ts">
import { LoaderCircleIcon, SearchIcon, XIcon } from '@lucide/vue'
const model = defineModel<string>({ default: '' })
withDefaults(
  defineProps<{
    label?: string
    placeholder?: string
    /** Buscando: a lupa dá lugar ao aviso de espera. */
    busy?: boolean
    /** Atributos do campo; os do componente ficam em volta dele. */
    inputAttrs?: Record<string, string>
  }>(),
  {
    label: 'Buscar',
    placeholder: 'Buscar produto ou categoria',
    busy: false,
    inputAttrs: () => ({}),
  },
)
</script>

<template>
  <label class="search-shell relative block">
    <span class="sr-only">{{ label }}</span>
    <component
      :is="busy ? LoaderCircleIcon : SearchIcon"
      :size="18"
      :class="{ 'animate-spin motion-reduce:animate-none': busy }"
      class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-muted)]"
      aria-hidden="true"
    />
    <UiInput
      v-bind="inputAttrs"
      v-model="model"
      type="search"
      :placeholder="placeholder"
      class="pl-10 pr-12"
    />
    <button
      v-if="model"
      type="button"
      class="absolute right-0 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full text-[var(--color-muted)]"
      aria-label="Limpar busca"
      @click="model = ''"
    >
      <XIcon :size="18" aria-hidden="true" />
    </button>
  </label>
</template>

<style scoped>
.search-shell :deep(input) {
  border-color: color-mix(in srgb, var(--color-primary), transparent 82%);
  background: var(--color-surface);
  box-shadow:
    inset 0 1px 0 rgb(255 255 255 / 0.8),
    var(--shadow-sm);
  transition:
    border-color var(--duration-fast),
    box-shadow var(--duration-fast),
    transform var(--duration-fast);
}
/* O Chrome e o Safari põem um X próprio; o nosso já limpa a busca. */
.search-shell :deep(input::-webkit-search-cancel-button) {
  display: none;
}
.search-shell :deep(input:focus) {
  border-color: var(--color-primary);
  box-shadow:
    0 0 0 3px rgb(21 92 59 / 0.11),
    var(--shadow-sm);
}
</style>
