<script setup lang="ts">
import { SaveIcon, Trash2Icon } from '@lucide/vue'
import { formatCurrency } from '~/utils/currency'
import PurchaseProductPicker from './PurchaseProductPicker.vue'
import {
  amountUnit,
  lineTotal,
  linesProblem,
  linesTotal,
  priceUnit,
  type Purchase,
  type PurchaseLine,
  type PurchaseProduct,
  type PurchaseRequest,
  type Supplier,
} from '../purchasing'

/** Fornecedor, produtos e observação de um pedido de compra. */
const props = defineProps<{
  suppliers: Supplier[]
  purchase?: Purchase
  supplierId?: number
  saving?: boolean
}>()
const emit = defineEmits<{ save: [value: PurchaseRequest] }>()
/** Há mudança que ainda não foi salva. */
const changed = defineModel<boolean>('changed', { default: false })

const supplier = ref(props.purchase?.fornecedorId ?? props.supplierId)
const notes = ref(props.purchase?.observacao ?? '')
const lines = ref<PurchaseLine[]>(
  (props.purchase?.itens ?? [])
    .filter((item) => item.produtoId)
    .map((item) => ({
      productId: item.produtoId!,
      name: item.nome ?? '',
      unit: item.unidadeVenda ?? 'UNIDADE',
      quantity: item.qtd ?? 1,
      price: item.precoUnit,
    })),
)
const gone = (props.purchase?.itens ?? []).filter((item) => !item.produtoId)
const problem = ref('')
watch(
  [supplier, notes, lines],
  () => {
    changed.value = true
    problem.value = ''
  },
  { deep: true },
)

const suggestions = ref<PurchaseProduct[]>([])
watch(
  supplier,
  async (id) => {
    suggestions.value = []
    if (!id) return
    // Só um atalho: sem ele, a busca continua funcionando.
    const products = await $fetch<PurchaseProduct[]>(
      `/api/admin/fornecedores/${id}/produtos`,
    ).catch(() => [])
    if (supplier.value === id) suggestions.value = products
  },
  { immediate: import.meta.client },
)

function add(product: PurchaseProduct) {
  if (!product.id) return
  lines.value.push({
    productId: product.id,
    name: product.nome ?? '',
    unit: product.unidadeVenda ?? 'UNIDADE',
    quantity: 1,
    price: product.precoCompra,
  })
}
function submit() {
  problem.value = supplier.value
    ? (linesProblem(lines.value) ?? '')
    : 'Escolha o fornecedor do pedido.'
  if (problem.value) return
  emit('save', {
    fornecedorId: supplier.value!,
    observacao: notes.value.trim() || undefined,
    itens: lines.value.map((line) => ({
      produtoId: line.productId,
      qtd: line.quantity,
      precoUnit: line.price || undefined,
    })),
  })
}
</script>

<template>
  <form class="space-y-5" novalidate @submit.prevent="submit">
    <UiCard class="space-y-4">
      <label class="block text-sm font-bold"
        >Fornecedor<UiSelect
          v-model="supplier"
          class="mt-1 font-normal"
          :options="suppliers.map((s) => ({ label: s.nome ?? '', value: s.id! }))"
          placeholder="Escolha o fornecedor"
      /></label>
      <PurchaseProductPicker
        label="Buscar produto para o pedido"
        :chosen="lines.map((line) => line.productId)"
        :suggestions="suggestions"
        @pick="add"
      />
    </UiCard>
    <UiCard>
      <h2 class="font-[var(--font-display)] text-xl font-bold">Itens do pedido</h2>
      <p v-if="gone.length" class="mt-2 text-sm text-[var(--color-warning)]">
        {{ gone.map((item) => item.nome).join(', ') }}: saiu do catálogo e sai do pedido ao salvar.
      </p>
      <p v-if="!lines.length" class="mt-3 text-sm text-[var(--color-muted)]">
        Nenhum produto ainda. Use a busca acima.
      </p>
      <ul v-else class="mt-2 divide-y divide-[var(--color-border)]" data-testid="itens-da-compra">
        <li
          v-for="(line, index) in lines"
          :key="line.productId"
          class="grid grid-cols-[1fr_1fr_2.75rem] items-end gap-x-3 gap-y-2 py-3 sm:grid-cols-[minmax(0,1fr)_8rem_9rem_2.75rem]"
        >
          <div class="col-span-3 min-w-0 self-center sm:col-span-1">
            <strong class="break-words">{{ line.name }}</strong>
            <p v-if="line.price" class="text-sm tabular-nums text-[var(--color-muted)]">
              {{ formatCurrency(lineTotal(line)) }}
            </p>
          </div>
          <label class="block"
            ><span class="text-xs font-bold">Quantidade ({{ amountUnit(line.unit) }})</span
            ><UiInput
              v-model="line.quantity"
              type="number"
              class="mt-1"
              min="0"
              :step="line.unit === 'UNIDADE' ? 1 : 0.001"
              inputmode="decimal"
              :aria-label="`Quantidade de ${line.name}`"
          /></label>
          <label class="block"
            ><span class="text-xs font-bold">Preço ({{ priceUnit(line.unit) }})</span
            ><UiInput
              v-model="line.price"
              mask="currency"
              class="mt-1"
              placeholder="Opcional"
              :aria-label="`Preço de compra de ${line.name}`"
          /></label>
          <UiButton
            size="icon"
            variant="ghost"
            :aria-label="`Tirar ${line.name} do pedido`"
            @click="lines.splice(index, 1)"
            ><Trash2Icon :size="17"
          /></UiButton>
        </li>
      </ul>
      <p
        v-if="linesTotal(lines)"
        class="flex justify-between border-t border-[var(--color-border)] pt-3 font-bold tabular-nums"
      >
        <span>Total</span
        ><span data-testid="total-da-compra">{{ formatCurrency(linesTotal(lines)) }}</span>
      </p>
      <label class="mt-4 block text-sm font-bold"
        >Observação <span class="font-normal text-[var(--color-muted)]">(opcional)</span
        ><UiTextarea
          v-model="notes"
          class="mt-1"
          maxlength="1000"
          placeholder="Ex.: entregar até sexta, pela manhã"
      /></label>
      <p v-if="problem" role="alert" class="mt-3 text-sm text-[var(--color-danger)]">
        {{ problem }}
      </p>
      <UiButton
        type="submit"
        class="mt-4 w-full sm:w-auto"
        :disabled="saving || (purchase && !changed)"
        ><SaveIcon :size="17" aria-hidden="true" />{{
          purchase ? 'Salvar mudanças' : 'Salvar pedido'
        }}</UiButton
      >
    </UiCard>
  </form>
</template>
