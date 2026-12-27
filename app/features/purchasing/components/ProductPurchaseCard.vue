<script setup lang="ts">
import { SaveIcon } from '@lucide/vue'
import { errorMessage } from '~/features/billing/utils/errors'
import { formatCurrency } from '~/utils/currency'
import { margin, priceUnit, type PurchaseProduct, type Supplier } from '../purchasing'

/** De quem a loja compra este produto e por quanto. Salva separado: o cliente nunca recebe estes dados. */
const props = defineProps<{ productId: number }>()
const NONE = 0
const endpoint = `/api/admin/compras/produtos/${props.productId}`
const {
  data: product,
  status,
  error,
  refresh,
} = await useFetch<PurchaseProduct>(endpoint, { key: `compra-${props.productId}` })
const { data: suppliers } = await useFetch<Supplier[]>('/api/admin/fornecedores')
const supplier = ref(product.value?.fornecedorId ?? NONE)
const price = ref(product.value?.precoCompra)
const saving = ref(false)
const feedback = ref('')
const failure = ref('')
watch(product, (value) => {
  supplier.value = value?.fornecedorId ?? NONE
  price.value = value?.precoCompra
})

const left = computed(() => margin(product.value?.precoVenda, price.value))
async function save() {
  saving.value = true
  feedback.value = ''
  failure.value = ''
  try {
    product.value = await $fetch<PurchaseProduct>(endpoint, {
      method: 'PUT',
      body: { fornecedorId: supplier.value || undefined, precoCompra: price.value || undefined },
    })
    feedback.value = 'Dados de compra salvos.'
  } catch (reason) {
    failure.value = errorMessage(reason, 'Não foi possível salvar os dados de compra.')
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <UiCard data-testid="compra-do-produto">
    <h2 class="font-[var(--font-display)] text-xl font-bold">Compra</h2>
    <p class="text-sm text-[var(--color-muted)]">
      Só o admin da loja vê. Serve para estimar o lucro e montar pedidos ao fornecedor.
    </p>
    <AdminListSkeleton v-if="status === 'pending' && !product" class="mt-4" />
    <ErrorState
      v-else-if="error"
      class="mt-4"
      title="Não foi possível carregar os dados de compra"
      @retry="refresh"
    />
    <form v-else class="mt-4 space-y-3" novalidate @submit.prevent="save">
      <div class="grid gap-3 sm:grid-cols-2">
        <label class="text-sm font-bold"
          >Fornecedor<UiSelect
            v-model="supplier"
            class="mt-1 font-normal"
            :options="[
              { label: 'Nenhum', value: NONE },
              ...(suppliers ?? []).map((s) => ({ label: s.nome ?? '', value: s.id! })),
            ]"
          /><NuxtLink
            v-if="!suppliers?.length"
            to="/admin/fornecedores"
            class="mt-1 inline-block text-xs font-normal text-[var(--color-primary)] underline"
            >Cadastrar o primeiro fornecedor</NuxtLink
          ></label
        >
        <label class="text-sm font-bold"
          >Preço de compra ({{ priceUnit(product?.unidadeVenda) }})<UiInput
            v-model="price"
            mask="currency"
            class="mt-1"
            placeholder="Quanto você paga"
        /></label>
      </div>
      <p v-if="left" class="text-sm" data-testid="margem">
        <template v-if="left.value >= 0"
          >Sobram <strong>{{ formatCurrency(left.value) }}</strong> por venda ({{ left.percent }}%
          do preço).</template
        ><strong v-else class="text-[var(--color-danger)]"
          >O preço de venda está {{ formatCurrency(-left.value) }} abaixo do de compra.</strong
        >
      </p>
      <p v-if="failure" role="alert" class="text-sm text-[var(--color-danger)]">{{ failure }}</p>
      <p v-if="feedback" role="status" class="text-sm text-[var(--color-primary)]">
        {{ feedback }}
      </p>
      <UiButton type="submit" variant="outline" :disabled="saving"
        ><SaveIcon :size="17" aria-hidden="true" />Salvar compra</UiButton
      >
    </form>
  </UiCard>
</template>
