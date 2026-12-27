<script setup lang="ts">
import { PlusIcon } from '@lucide/vue'
import { formatCurrency } from '~/utils/currency'
import { priceUnit, type PurchaseProduct } from '../purchasing'

/** Busca no catálogo da loja e devolve o produto escolhido; a lista fica aberta para escolher mais. */
const props = defineProps<{
  label: string
  /** Já escolhidos: aparecem marcados, sem poder entrar de novo. */
  chosen: number[]
  /** O que aparece antes de digitar (os produtos do fornecedor). */
  suggestions?: PurchaseProduct[]
}>()
const emit = defineEmits<{ pick: [product: PurchaseProduct] }>()
const search = ref('')
const found = ref<PurchaseProduct[]>([])
const state = ref<'idle' | 'loading' | 'done' | 'error'>('idle')
watchDebounced(
  search,
  async (value) => {
    const term = value.trim()
    if (term.length < 3) {
      found.value = []
      state.value = 'idle'
      return
    }
    state.value = 'loading'
    try {
      const products = await $fetch<PurchaseProduct[]>('/api/admin/compras/produtos', {
        query: { filtro: term },
      })
      if (term !== search.value.trim()) return
      found.value = products
      state.value = 'done'
    } catch {
      if (term === search.value.trim()) state.value = 'error'
    }
  },
  { debounce: 350 },
)
const typing = computed(() => search.value.trim().length >= 3)
const options = computed(() =>
  typing.value ? found.value : (props.suggestions ?? []).filter((p) => !isChosen(p)),
)
const isChosen = (product: PurchaseProduct) => props.chosen.includes(product.id ?? 0)
</script>

<template>
  <div>
    <SearchInput v-model="search" :label="label" :placeholder="label" />
    <p v-if="!typing && options.length" class="mt-3 text-sm font-bold">Produtos deste fornecedor</p>
    <ul
      v-if="options.length"
      class="mt-2 max-h-72 divide-y divide-[var(--color-border)] overflow-y-auto rounded-[var(--radius-md)] border border-[var(--color-border)]"
      aria-label="Produtos para adicionar"
    >
      <li v-for="product in options" :key="product.id">
        <button
          type="button"
          class="flex min-h-11 w-full items-center gap-3 px-3 py-2 text-left text-sm hover:bg-[var(--color-surface-muted)] focus-visible:-outline-offset-2 disabled:opacity-60"
          :disabled="isChosen(product)"
          @click="emit('pick', product)"
        >
          <span class="min-w-0 flex-1 break-words"
            >{{ product.nome
            }}<span class="block text-xs text-[var(--color-muted)]"
              ><template v-if="product.precoCompra"
                >Compra: {{ formatCurrency(product.precoCompra) }}
                {{ priceUnit(product.unidadeVenda) }}</template
              ><template v-else>Sem preço de compra</template
              ><template v-if="product.fornecedorNome && typing">
                · {{ product.fornecedorNome }}</template
              ></span
            ></span
          >
          <span v-if="isChosen(product)" class="flex-none text-xs font-semibold">Na lista</span>
          <PlusIcon v-else :size="17" class="flex-none" aria-hidden="true" />
        </button>
      </li>
    </ul>
    <p class="mt-2 text-xs text-[var(--color-muted)]" role="status">
      <template v-if="search.trim() && !typing">Digite pelo menos 3 letras.</template>
      <template v-else-if="state === 'loading'">Buscando…</template>
      <template v-else-if="state === 'error'">Não foi possível buscar. Tente de novo.</template>
      <template v-else-if="typing && state === 'done' && !found.length"
        >Nenhum produto da loja com esse nome.</template
      >
    </p>
  </div>
</template>
