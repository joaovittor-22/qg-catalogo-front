<script setup lang="ts">
import { PaperclipIcon, PlusIcon } from '@lucide/vue'
import { useAuth } from '~/features/auth/composables/useAuth'
import { CHANNELS, STATUS, type PurchaseSummary } from '~/features/purchasing/purchasing'
import { formatCurrency } from '~/utils/currency'
import { formatDate } from '~/utils/date'

definePageMeta({ layout: 'admin', middleware: ['auth', 'owner'] })
useHead({ title: `Pedidos de compra — ${BRAND}` })
const PAGE = 30
const { user } = useAuth()
const publicStore = computed(() => user.value?.tipoLoja === 'PUBLICA')
const {
  data: purchases,
  status,
  error,
  refresh,
} = await useFetch<PurchaseSummary[]>('/api/admin/compras/pedidos')
const more = ref((purchases.value?.length ?? 0) === PAGE)
const loadingMore = ref(false)
const failure = ref('')
let page = 0
async function loadMore() {
  loadingMore.value = true
  failure.value = ''
  try {
    const next = await $fetch<PurchaseSummary[]>('/api/admin/compras/pedidos', {
      query: { pagina: page + 1 },
    })
    page++
    more.value = next.length === PAGE
    purchases.value = [...(purchases.value ?? []), ...next]
  } catch {
    failure.value = 'Não foi possível carregar mais pedidos.'
  } finally {
    loadingMore.value = false
  }
}
</script>

<template>
  <div>
    <PageHeader
      eyebrow="Compras"
      title="Pedidos de compra"
      description="O que a loja pediu aos fornecedores, com nota e comprovante guardados."
      ><template v-if="!publicStore" #actions
        ><NuxtLink
          to="/admin/fornecedores"
          class="inline-flex min-h-11 items-center justify-center rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] px-4 font-bold hover:bg-[var(--color-surface-muted)]"
          >Fornecedores</NuxtLink
        ><NuxtLink
          to="/admin/compras/novo"
          class="inline-flex min-h-11 items-center justify-center gap-2 rounded-[var(--radius-md)] bg-[var(--color-primary)] px-4 font-bold text-[var(--color-primary-foreground)]"
          ><PlusIcon :size="17" aria-hidden="true" />Novo pedido</NuxtLink
        ></template
      ></PageHeader
    >
    <EmptyState
      v-if="publicStore"
      title="Loja pública não faz compras"
      description="Ela só ajuda no pedido a outra loja, e quem compra os produtos é quem vende."
    />
    <AdminListSkeleton v-else-if="status === 'pending' && !purchases" />
    <ErrorState
      v-else-if="error"
      title="Não foi possível carregar os pedidos de compra"
      @retry="refresh"
    />
    <EmptyState
      v-else-if="!purchases?.length"
      title="Nenhum pedido de compra"
      description="Monte o primeiro escolhendo o fornecedor e os produtos."
    />
    <ul v-else class="space-y-3">
      <li v-for="purchase in purchases" :key="purchase.id">
        <NuxtLink
          :to="`/admin/compras/${purchase.id}`"
          class="block rounded-[var(--radius-lg)]"
          data-testid="compra"
        >
          <UiCard
            class="flex flex-wrap items-center gap-x-4 gap-y-2 hover:bg-[var(--color-surface-muted)]"
          >
            <div class="min-w-0 flex-1 basis-52">
              <strong class="break-words"
                >nº {{ purchase.id }} · {{ purchase.fornecedorNome }}</strong
              >
              <p class="text-sm text-[var(--color-muted)]">
                {{ formatDate(purchase.criadoEm ?? '') }} · {{ purchase.itens }}
                {{ purchase.itens === 1 ? 'item' : 'itens'
                }}<template v-if="purchase.canal"> · {{ CHANNELS[purchase.canal] }}</template>
              </p>
            </div>
            <span
              v-if="purchase.anexos"
              class="inline-flex items-center gap-1 text-sm text-[var(--color-muted)]"
              ><PaperclipIcon :size="15" aria-hidden="true" /><span class="sr-only">Arquivos:</span
              >{{ purchase.anexos }}</span
            >
            <strong v-if="purchase.total" class="tabular-nums">{{
              formatCurrency(purchase.total)
            }}</strong>
            <UiBadge :tone="STATUS[purchase.status ?? 'RASCUNHO'].tone">{{
              STATUS[purchase.status ?? 'RASCUNHO'].label
            }}</UiBadge>
          </UiCard>
        </NuxtLink>
      </li>
    </ul>
    <div v-if="more" class="mt-4 text-center">
      <UiButton variant="outline" :disabled="loadingMore" @click="loadMore">{{
        loadingMore ? 'Carregando…' : 'Ver mais antigos'
      }}</UiButton>
      <p v-if="failure" role="alert" class="mt-2 text-sm text-[var(--color-danger)]">
        {{ failure }}
      </p>
    </div>
  </div>
</template>
