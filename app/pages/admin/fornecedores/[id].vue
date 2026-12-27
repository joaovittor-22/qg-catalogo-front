<script setup lang="ts">
import { ArrowLeftIcon, ShoppingBasketIcon, UnlinkIcon } from '@lucide/vue'
import { errorMessage } from '~/features/billing/utils/errors'
import PurchaseProductPicker from '~/features/purchasing/components/PurchaseProductPicker.vue'
import {
  margin,
  priceUnit,
  type PurchaseProduct,
  type Supplier,
} from '~/features/purchasing/purchasing'
import { formatCurrency } from '~/utils/currency'

definePageMeta({ layout: 'admin', middleware: ['auth', 'owner'] })
const id = Number(useRoute().params.id)
const { data: suppliers } = await useFetch<Supplier[]>('/api/admin/fornecedores')
const supplier = computed(() => suppliers.value?.find((item) => item.id === id))
useHead({ title: () => `${supplier.value?.nome ?? 'Fornecedor'} — ${BRAND}` })
const {
  data: products,
  status,
  error,
  refresh,
} = await useFetch<PurchaseProduct[]>(`/api/admin/fornecedores/${id}/produtos`, { deep: true })

const failure = ref('')
const feedback = ref('')
/** O fornecedor muda; o preço de compra vai junto porque a API grava os dois como vierem. */
async function save(product: PurchaseProduct, supplierId: number | undefined, message: string) {
  failure.value = ''
  feedback.value = ''
  try {
    const saved = await $fetch<PurchaseProduct>(`/api/admin/compras/produtos/${product.id}`, {
      method: 'PUT',
      body: { fornecedorId: supplierId, precoCompra: product.precoCompra || undefined },
    })
    const others = (products.value ?? []).filter((item) => item.id !== product.id)
    products.value = supplierId
      ? [...others, saved].sort((a, b) => (a.nome ?? '').localeCompare(b.nome ?? '', 'pt-BR'))
      : others
    feedback.value = message
  } catch (reason) {
    failure.value = errorMessage(reason, 'Não foi possível salvar o produto.')
  }
}
const left = (product: PurchaseProduct) => margin(product.precoVenda, product.precoCompra)
</script>

<template>
  <div>
    <PageHeader
      eyebrow="Fornecedor"
      :title="supplier?.nome ?? 'Fornecedor'"
      description="Os produtos que a loja compra dele e quanto paga em cada um."
      ><template #actions
        ><NuxtLink
          to="/admin/fornecedores"
          class="inline-flex min-h-11 items-center justify-center gap-2 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] px-4 font-bold hover:bg-[var(--color-surface-muted)]"
          ><ArrowLeftIcon :size="17" aria-hidden="true" />Voltar</NuxtLink
        ><NuxtLink
          :to="{ path: '/admin/compras/novo', query: { fornecedor: id } }"
          class="inline-flex min-h-11 items-center justify-center gap-2 rounded-[var(--radius-md)] bg-[var(--color-primary)] px-4 font-bold text-[var(--color-primary-foreground)]"
          ><ShoppingBasketIcon :size="17" aria-hidden="true" />Novo pedido</NuxtLink
        ></template
      ></PageHeader
    >
    <AdminListSkeleton v-if="status === 'pending' && !products" />
    <ErrorState v-else-if="error" title="Não foi possível carregar os produtos" @retry="refresh" />
    <div v-else class="grid items-start gap-5 xl:grid-cols-[1fr_24rem]">
      <UiCard class="xl:order-2">
        <h2 class="mb-3 font-[var(--font-display)] text-xl font-bold">Vincular produto</h2>
        <PurchaseProductPicker
          label="Buscar produto da loja"
          :chosen="(products ?? []).map((product) => product.id ?? 0)"
          @pick="save($event, id, `${$event.nome} vinculado.`)"
        />
        <p class="mt-2 text-xs text-[var(--color-muted)]">
          Cada produto tem um fornecedor. Ao vincular aqui, ele sai do anterior.
        </p>
      </UiCard>
      <div class="space-y-3">
        <p v-if="failure" role="alert" class="text-sm text-[var(--color-danger)]">{{ failure }}</p>
        <p
          v-if="feedback"
          role="status"
          class="rounded-[var(--radius-md)] bg-[var(--color-secondary)] p-3 text-sm text-[var(--color-primary)]"
        >
          {{ feedback }}
        </p>
        <EmptyState
          v-if="!products?.length"
          title="Nenhum produto vinculado"
          description="Busque um produto da loja para dizer que ele vem deste fornecedor."
        />
        <UiCard
          v-for="product in products"
          :key="product.id"
          class="flex flex-wrap items-end gap-3"
          data-testid="produto-do-fornecedor"
        >
          <div class="min-w-0 flex-1 basis-48 self-center">
            <strong class="break-words">{{ product.nome }}</strong>
            <p class="text-sm text-[var(--color-muted)]">
              Vende a {{ formatCurrency(product.precoVenda ?? 0)
              }}<template v-if="left(product)">
                · {{ formatCurrency(left(product)!.value) }} de lucro ({{
                  left(product)!.percent
                }}%)</template
              >
            </p>
          </div>
          <label class="block w-40"
            ><span class="text-xs font-bold"
              >Preço de compra ({{ priceUnit(product.unidadeVenda) }})</span
            ><UiInput
              v-model="product.precoCompra"
              mask="currency"
              class="mt-1"
              :aria-label="`Preço de compra de ${product.nome}`"
              @change="save(product, id, `Preço de ${product.nome} salvo.`)"
          /></label>
          <UiButton
            size="icon"
            variant="ghost"
            :aria-label="`Desvincular ${product.nome}`"
            @click="save(product, undefined, `${product.nome} desvinculado.`)"
            ><UnlinkIcon :size="17"
          /></UiButton>
        </UiCard>
      </div>
    </div>
  </div>
</template>
