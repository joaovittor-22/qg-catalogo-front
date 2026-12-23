<script setup lang="ts">
import type { Substitute } from '../../storefront/types'
import { describeDifference, findSubstitutes } from '../utils/substitutes'

const props = defineProps<{ itemName: string; options: Substitute[]; selectedId?: number }>()
const emit = defineEmits<{ select: [substitute: Substitute]; similar: [] }>()

const search = ref('')
const changing = ref(false)
const root = useTemplateRef<HTMLElement>('root')
const selected = computed(() =>
  props.options.find((option) => option.produtoId === props.selectedId),
)
const found = computed(() => findSubstitutes(props.options, props.itemName, search.value))
const hidden = computed(() => found.value.total - found.value.items.length)

function select(option: Substitute) {
  emit('select', option)
  search.value = ''
  changing.value = false
  // A lista some: o foco vai para o "Trocar", senão quem usa teclado se perde.
  nextTick(() => root.value?.querySelector<HTMLButtonElement>('[data-change]')?.focus())
}

function change() {
  changing.value = true
  nextTick(() => root.value?.querySelector<HTMLInputElement>('input')?.focus())
}
</script>

<template>
  <div ref="root" class="mt-2">
    <div
      v-if="selected && !changing"
      class="flex items-center justify-between gap-3 rounded-[var(--radius-md)] border border-[var(--color-primary)] bg-[var(--color-surface)] py-2 pl-3 pr-2"
      data-testid="substituto-escolhido"
    >
      <p class="min-w-0 break-words text-sm">
        <strong>{{ selected.nome }}</strong>
        <span class="block text-xs text-[var(--color-muted)]">{{
          describeDifference(selected.diferenca)
        }}</span>
      </p>
      <UiButton size="sm" variant="ghost" class="shrink-0" data-change @click="change"
        >Trocar</UiButton
      >
    </div>
    <template v-else>
      <SearchInput v-model="search" label="Buscar substituto" placeholder="Buscar substituto" />
      <p class="mt-2 text-xs text-[var(--color-muted)]" role="status">
        <template v-if="!found.total">Nenhum produto com esse nome nesta categoria.</template>
        <template v-else-if="found.approximate"
          >Não achamos “{{ search.trim() }}”. Mostrando o mais parecido.</template
        >
        <template v-else-if="search.trim()">{{
          found.total === 1 ? '1 produto encontrado' : `${found.total} produtos encontrados`
        }}</template>
        <template v-else>Mais parecidos. Digite para ver outros.</template>
      </p>
      <UiButton
        v-if="!found.total"
        size="sm"
        variant="outline"
        class="mt-2 w-full"
        @click="emit('similar')"
        >Aceitar similar de qualquer marca</UiButton
      >
      <ul
        v-else
        class="mt-2 max-h-80 divide-y divide-[var(--color-border)] overflow-y-auto rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)]"
        aria-label="Produtos para substituir"
      >
        <li v-for="option in found.items" :key="option.produtoId">
          <button
            type="button"
            class="flex min-h-11 w-full items-center justify-between gap-3 px-3 py-2 text-left text-sm hover:bg-[var(--color-surface-muted)] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--color-primary)]"
            :aria-current="option.produtoId === selectedId || undefined"
            @click="select(option)"
          >
            <span class="min-w-0 break-words">{{ option.nome }}</span>
            <span class="shrink-0 text-xs text-[var(--color-muted)]">{{
              describeDifference(option.diferenca)
            }}</span>
          </button>
        </li>
        <li v-if="search.trim() && hidden > 0" class="px-3 py-2 text-xs text-[var(--color-muted)]">
          Mais {{ hidden }}. Digite mais para achar.
        </li>
      </ul>
    </template>
  </div>
</template>
