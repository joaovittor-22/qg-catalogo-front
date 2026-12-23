<script setup lang="ts">
import type { Product } from '../../storefront/types'

/** Busca no painel pelo nome; mostra só os primeiros, o resto aparece digitando mais. */
const productId = defineModel<string>({ default: '' })
const props = defineProps<{ currentName?: string }>()
const search = ref('')
const found = ref<Product[]>([])
const chosenName = ref(props.currentName ?? '')
const searched = ref(false)
watchDebounced(
  search,
  async (value) => {
    const term = value.trim()
    searched.value = false
    if (term.length < 3) {
      found.value = []
      return
    }
    try {
      const products = await $fetch<Product[]>('/api/admin/produtos', { query: { filtro: term } })
      if (term !== search.value.trim()) return
      found.value = products.filter((product) => product.ativo).slice(0, 8)
    } catch {
      found.value = []
    }
    searched.value = true
  },
  { debounce: 350 },
)
function choose(product: Product) {
  productId.value = String(product.id)
  chosenName.value = product.nome ?? ''
  search.value = ''
  found.value = []
}
</script>

<template>
  <div>
    <p v-if="productId" class="mb-2 break-words text-sm">
      Abre: <strong>{{ chosenName || `produto ${productId}` }}</strong>
    </p>
    <SearchInput v-model="search" label="Produto que o banner abre" placeholder="Buscar produto" />
    <ul
      v-if="found.length"
      class="mt-2 max-h-72 divide-y divide-[var(--color-border)] overflow-y-auto rounded-[var(--radius-md)] border border-[var(--color-border)]"
      aria-label="Produtos encontrados"
    >
      <li v-for="product in found" :key="product.id">
        <button
          type="button"
          class="min-h-11 w-full break-words px-3 py-2 text-left text-sm hover:bg-[var(--color-surface-muted)] focus-visible:-outline-offset-2"
          @click="choose(product)"
        >
          {{ product.nome }}
        </button>
      </li>
    </ul>
    <p
      v-else-if="search.trim() && (search.trim().length < 3 || searched)"
      class="mt-2 text-xs text-[var(--color-muted)]"
      role="status"
    >
      {{
        search.trim().length < 3
          ? 'Digite pelo menos 3 letras.'
          : 'Nenhum produto à venda com esse nome.'
      }}
    </p>
  </div>
</template>
