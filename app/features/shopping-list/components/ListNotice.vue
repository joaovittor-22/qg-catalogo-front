<script setup lang="ts">
import { ListChecksIcon, XIcon } from '@lucide/vue'
import type { ListSummary } from '../shopping-list'

defineProps<{ summary: ListSummary }>()
defineEmits<{ dismiss: [] }>()
</script>

<template>
  <section
    class="relative rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-secondary)] p-4 pr-14"
    aria-labelledby="lista-montada"
    data-testid="lista-montada"
  >
    <h2 id="lista-montada" class="flex items-center gap-2 font-bold">
      <ListChecksIcon
        :size="20"
        class="flex-none text-[var(--color-primary)]"
        aria-hidden="true"
      />{{ summary.title }}
    </h2>
    <p class="mt-1 text-sm">
      {{ summary.items }} {{ summary.items === 1 ? 'produto' : 'produtos' }}, cerca de
      <strong><MoneyDisplay :value="summary.total" /></strong>. Mude as quantidades, tire o que não
      quer ou acrescente mais.
    </p>
    <ul v-if="summary.notes.length" class="mt-2 grid list-disc gap-1 pl-5 text-sm">
      <li v-for="note in summary.notes" :key="note" class="break-words">{{ note }}</li>
    </ul>
    <NuxtLink
      :to="summary.link.to"
      class="mt-1 inline-flex min-h-11 items-center text-sm font-bold text-[var(--color-primary)] underline underline-offset-4"
      >{{ summary.link.label }}</NuxtLink
    >
    <button
      type="button"
      class="absolute right-1 top-1 grid size-11 place-items-center rounded-full"
      aria-label="Fechar aviso da lista"
      @click="$emit('dismiss')"
    >
      <XIcon :size="18" aria-hidden="true" />
    </button>
  </section>
</template>
