<script setup lang="ts">
import { ChevronDownIcon } from '@lucide/vue'
import SectionEditor from './SectionEditor.vue'
import type { EditableSection } from '../sections'

/** Na criação da loja: já vem pronto e fica recolhido; só mexe quem quer. */
const sections = defineModel<EditableSection[]>({ required: true })
const activeCount = computed(() => sections.value.filter((section) => section.ativo).length)
</script>

<template>
  <UiCard>
    <details class="group" data-testid="secoes-sugeridas">
      <summary class="flex min-h-11 cursor-pointer list-none items-center gap-3">
        <span class="min-w-0 flex-1">
          <span class="block font-[var(--font-display)] text-xl font-bold"
            >Página inicial do cardápio</span
          >
          <span class="mt-1 block text-sm text-[var(--color-muted)]"
            >{{ activeCount }} seções sugeridas, como Oferta do dia, Feira e Bebidas. Mude agora ou
            depois, no painel.</span
          >
        </span>
        <ChevronDownIcon
          :size="20"
          class="flex-none transition-transform group-open:rotate-180"
          aria-hidden="true"
        />
      </summary>
      <SectionEditor v-model="sections" class="mt-4" />
    </details>
  </UiCard>
</template>
