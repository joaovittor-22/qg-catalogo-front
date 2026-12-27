<script setup lang="ts">
import { PencilIcon, SaveIcon, Trash2Icon } from '@lucide/vue'
import { formatCurrency } from '~/utils/currency'
import PurchaseProductPicker from './PurchaseProductPicker.vue'
import {
  amountUnit,
  lineTotal,
  linesProblem,
  linesTotal,
  priceEditor,
  priceUnit,
  PURCHASE_DRAFT,
  type Purchase,
  type AgreedPrice,
  type PurchaseDraft,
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

const key = String(props.purchase?.id ?? 'novo')
const saved = useState<PurchaseDraft | undefined>(PURCHASE_DRAFT, () => undefined)
const draft = saved.value?.purchase === key ? saved.value : undefined
saved.value = undefined

const supplier = ref(draft ? draft.supplier : (props.purchase?.fornecedorId ?? props.supplierId))
const notes = ref(draft?.notes ?? props.purchase?.observacao ?? '')
const lines = ref<PurchaseLine[]>(
  draft?.lines ??
    (props.purchase?.itens ?? [])
      .filter((item) => item.produtoId)
      .map((item) => ({
        productId: item.produtoId!,
        name: item.nome ?? '',
        unit: item.unidadeVenda ?? 'UNIDADE',
        quantity: item.qtd ?? 1,
        price: item.precoDoFornecedor ? undefined : item.precoUnit,
        agreed: item.precoDoFornecedor ? item.precoUnit : undefined,
      })),
)
const gone = (props.purchase?.itens ?? []).filter((item) => !item.produtoId)
const problem = ref('')
if (draft) {
  changed.value = draft.changed
  refreshLine(draft.editing)
}
// O preço não conta como mudança: ele é do produto, não do pedido.
watch(
  () => [
    supplier.value,
    notes.value,
    ...lines.value.flatMap((line) => [line.productId, line.quantity, line.agreed]),
  ],
  () => {
    changed.value = true
    problem.value = ''
  },
)

/** De volta da tela do produto: mostra o preço que acabou de ser salvo. */
async function refreshLine(productId: number) {
  const product = await $fetch<PurchaseProduct>(`/api/admin/compras/produtos/${productId}`).catch(
    () => undefined,
  )
  const line = lines.value.find((item) => item.productId === productId)
  if (!product || !line) return
  line.price = product.precoCompra
  line.unit = product.unidadeVenda ?? line.unit
}
function keepDraft(line: PurchaseLine) {
  saved.value = {
    purchase: key,
    supplier: supplier.value,
    notes: notes.value,
    lines: lines.value,
    changed: changed.value,
    editing: line.productId,
  }
}

const suggestions = ref<PurchaseProduct[]>([])
/** Preços já combinados com o fornecedor escolhido, por produto. */
const agreed = ref(new Map<number, number>())
watch(
  supplier,
  async (id, previous) => {
    suggestions.value = []
    agreed.value = new Map()
    // O combinado é com o fornecedor: trocou, não vale mais.
    if (previous) for (const line of lines.value) line.agreed = undefined
    if (!id) return
    // Só um atalho: sem ele, a busca continua funcionando.
    const [products, prices] = await Promise.all([
      $fetch<PurchaseProduct[]>(`/api/admin/fornecedores/${id}/produtos`).catch(() => []),
      $fetch<AgreedPrice[]>(`/api/admin/fornecedores/${id}/precos`).catch(() => []),
    ])
    if (supplier.value !== id) return
    suggestions.value = products
    agreed.value = new Map(prices.map((item) => [item.produtoId!, item.preco!]))
    for (const line of lines.value)
      if (line.agreed === undefined) line.agreed = agreed.value.get(line.productId)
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
    agreed: agreed.value.get(product.id),
  })
}
const list = useTemplateRef<HTMLElement>('list')
/** Abre o campo já com o preço do produto, para ajustar. */
async function agree(line: PurchaseLine, index: number) {
  line.agreed = line.price ?? 0
  await nextTick()
  const input = list.value?.querySelector<HTMLInputElement>(`[data-line="${index}"] [data-agreed]`)
  input?.focus()
  input?.select()
}
function useProductPrice(line: PurchaseLine) {
  line.agreed = null
  refreshLine(line.productId)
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
      precoFornecedor: line.agreed || undefined,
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
      <p v-else class="mt-1 text-sm text-[var(--color-muted)]">
        O preço vem do produto. O combinado com o fornecedor fica lembrado para os próximos pedidos
        a ele.
      </p>
      <ul
        v-if="lines.length"
        ref="list"
        class="mt-2 divide-y divide-[var(--color-border)]"
        data-testid="itens-da-compra"
      >
        <li
          v-for="(line, index) in lines"
          :key="line.productId"
          :data-line="index"
          class="grid grid-cols-[1fr_1fr_2.75rem] items-end gap-x-3 gap-y-2 py-3 sm:grid-cols-[minmax(0,1fr)_8rem_9rem_2.75rem]"
        >
          <div class="col-span-3 min-w-0 self-center sm:col-span-1">
            <strong class="break-words">{{ line.name }}</strong>
            <p v-if="lineTotal(line)" class="text-sm tabular-nums text-[var(--color-muted)]">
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
          <label v-if="typeof line.agreed === 'number'" class="block"
            ><span class="text-xs font-bold">Combinado ({{ priceUnit(line.unit) }})</span
            ><UiInput
              v-model="line.agreed"
              mask="currency"
              class="mt-1"
              data-agreed
              :aria-label="`Preço combinado de ${line.name}`"
          /></label>
          <div v-else>
            <span class="text-xs font-bold">Preço ({{ priceUnit(line.unit) }})</span>
            <NuxtLink
              :to="priceEditor(line.productId, key)"
              class="mt-1 flex min-h-11 items-center justify-between gap-2 rounded-[var(--radius-md)] bg-[var(--color-surface-muted)] px-3 tabular-nums hover:underline"
              :aria-label="`${line.price ? `${formatCurrency(line.price)}, editar` : 'Informar'} o preço de compra de ${line.name}`"
              @click="keepDraft(line)"
              ><span>{{ line.price ? formatCurrency(line.price) : 'Informar' }}</span
              ><PencilIcon
                :size="15"
                class="flex-none text-[var(--color-primary)]"
                aria-hidden="true"
            /></NuxtLink>
          </div>
          <UiButton
            size="icon"
            variant="ghost"
            :aria-label="`Tirar ${line.name} do pedido`"
            @click="lines.splice(index, 1)"
            ><Trash2Icon :size="17"
          /></UiButton>
          <button
            v-if="supplier"
            type="button"
            class="col-span-full -mt-1 min-h-11 text-left text-xs font-semibold text-[var(--color-primary)] underline sm:text-right"
            :aria-label="
              typeof line.agreed === 'number'
                ? `Usar o preço do produto em ${line.name}`
                : `Combinar outro preço de ${line.name} com este fornecedor`
            "
            @click="typeof line.agreed === 'number' ? useProductPrice(line) : agree(line, index)"
          >
            {{
              typeof line.agreed === 'number'
                ? 'Usar o preço do produto'
                : 'Outro preço com este fornecedor'
            }}
          </button>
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
