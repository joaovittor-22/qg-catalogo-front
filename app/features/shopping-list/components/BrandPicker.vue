<script setup lang="ts">
import { MAX_BRANDS, type BrandsFound } from '../shopping-list'

const props = defineProps<{ storeSlug: string }>()
const open = defineModel<boolean>('open', { required: true })
useBackToClose(open)
const brands = defineModel<string[]>({ required: true })
const search = ref('')
const options = ref<string[]>([])
const found = ref<BrandsFound>()
const failed = ref(false)
const full = computed(() => brands.value.length >= MAX_BRANDS)
const count = computed(() => {
  const total = brands.value.length
  if (!total) return 'Nenhuma marca selecionada'
  return total === 1 ? '1 marca selecionada' : `${total} marcas selecionadas`
})
const hint = computed(() => {
  if (failed.value) return 'Não deu para buscar as marcas agora.'
  if (!found.value) return 'Buscando marcas…'
  if (!options.value.length && !search.value.trim()) return 'Esta loja não tem marcas cadastradas.'
  if (!options.value.length) return 'Não achamos essa marca entre os produtos que entram na lista.'
  if (found.value.parecidas) return `Não achamos “${search.value.trim()}”. Você quis dizer:`
  return found.value.temMais ? 'Digite para achar outras marcas.' : ''
})

async function load() {
  const term = search.value.trim()
  failed.value = false
  try {
    const result = await $fetch<BrandsFound>(
      `/api/storefront/${encodeURIComponent(props.storeSlug)}/brands`,
      { query: { search: term } },
    )
    if (term !== search.value.trim()) return
    found.value = result
    // Sem busca, as escolhidas vêm na frente. Marcar ou desmarcar não muda a ordem de lugar.
    options.value = [...new Set([...(term ? [] : brands.value), ...(result.marcas ?? [])])]
  } catch {
    if (term === search.value.trim()) failed.value = true
  }
}
watch(open, (opened) => {
  if (!opened) return
  if (search.value) search.value = ''
  void load()
})
watchDebounced(search, () => open.value && load(), { debounce: 250 })

/** Tocar de novo no campo seleciona o texto: a próxima marca é só digitar por cima. */
function selectText(event: FocusEvent) {
  if (event.target instanceof HTMLInputElement && event.target.type === 'search')
    event.target.select()
}
</script>

<template>
  <UiDialog
    v-model:open="open"
    title="Marcas preferidas"
    description="Entre produtos parecidos, a lista escolhe os destas marcas."
  >
    <div @focusin="selectText">
      <SearchInput v-model="search" label="Buscar marca" placeholder="Buscar marca" />
    </div>
    <div class="mt-2 flex min-h-11 items-center justify-between gap-2 text-sm">
      <p class="font-bold" role="status" data-testid="marcas-selecionadas">
        {{ count }}<span v-if="full" class="font-normal"> (máximo)</span>
      </p>
      <button
        v-if="brands.length"
        type="button"
        class="min-h-11 px-2 font-bold text-[var(--color-primary)] underline underline-offset-4"
        @click="brands = []"
      >
        Limpar
      </button>
    </div>
    <div
      class="h-[min(42dvh,20rem)] overflow-y-auto overscroll-contain border-y border-[var(--color-border)]"
    >
      <p v-if="hint" class="py-2 text-sm text-[var(--color-muted)]" role="status">
        {{ hint }}
        <button
          v-if="failed"
          type="button"
          class="min-h-11 font-bold text-[var(--color-primary)] underline underline-offset-4"
          @click="load"
        >
          Tentar de novo
        </button>
      </p>
      <ul class="divide-y divide-[var(--color-border)]" aria-label="Marcas">
        <li v-for="brand in options" :key="brand">
          <label class="brand">
            <input
              v-model="brands"
              type="checkbox"
              :value="brand"
              :disabled="full && !brands.includes(brand)"
            />
            <span class="min-w-0 break-words">{{ brand }}</span>
          </label>
        </li>
      </ul>
    </div>
    <UiButton class="mt-4 w-full" @click="open = false">Concluir</UiButton>
  </UiDialog>
</template>

<style scoped>
.brand {
  display: flex;
  min-height: 2.75rem;
  cursor: pointer;
  align-items: center;
  gap: var(--space-3);
  padding-inline: 0.25rem;
}
.brand input {
  width: 1.25rem;
  height: 1.25rem;
  flex: none;
  accent-color: var(--color-primary);
}
.brand:has(input:checked) {
  color: var(--color-primary);
  font-weight: 700;
}
.brand:has(input:disabled) {
  cursor: not-allowed;
  opacity: 0.55;
}
</style>
