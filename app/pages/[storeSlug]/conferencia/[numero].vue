<script setup lang="ts">
import { MessageCircleIcon } from '@lucide/vue'
import type { components } from '../../../../shared/api/generated/schema'
import { errorMessage } from '~/features/billing/utils/errors'
import ReviewItemCard from '~/features/review/components/ReviewItemCard.vue'
import { addPrices, endOfDay, parsePrices } from '~/features/review/utils/price-memory'
import {
  foundProductId,
  readReviewDraft,
  reviewTotal,
  saveReviewDraft,
  type Mark,
  type Marks,
  type ReviewItem,
} from '~/features/review/utils/review'
import StorefrontSkeleton from '~/features/storefront/components/StorefrontSkeleton.vue'
import { isSafeWhatsAppUrl } from '~/utils/whatsapp'

/**
 * Página de quem recebeu a lista no WhatsApp: abre pelo link da mensagem, sem login, marca o que
 * encontrou e volta para a conversa com a resposta pronta.
 */
type Review = components['schemas']['ConferenciaPublicaResponse']

definePageMeta({ layout: 'storefront' })
const route = useRoute()
const slug = String(route.params.storeSlug)
const orderNumber = String(route.params.numero).toUpperCase()
const endpoint = `/api/storefront/${encodeURIComponent(slug)}/orders/${encodeURIComponent(orderNumber)}/conferencia`
const query = { c: typeof route.query.c === 'string' ? route.query.c : '' }

useHead({
  title: `Conferir pedido #${orderNumber} — ${BRAND}`,
  meta: [
    { name: 'robots', content: 'noindex' },
    // A chave está no endereço da página: não vai para nenhum outro site.
    { name: 'referrer', content: 'no-referrer' },
  ],
})

const {
  data: review,
  status: loadStatus,
  error,
  refresh,
} = useFetch<Review>(endpoint, { query, server: false, lazy: true })

const marks = ref<Marks>({})
const items = computed<ReviewItem[]>(() => review.value?.itens ?? [])
const missing = computed(() => items.value.filter((item) => !markOf(item).status))
const total = computed(() => reviewTotal(items.value, marks.value))
const showMissing = ref(false)
const submitting = ref(false)
const submitError = ref('')

const priceCookie = useCookie<string>(`precos_${slug}`, {
  path: `/${slug}/conferencia`,
  expires: endOfDay(),
  sameSite: 'lax',
  secure: !import.meta.dev,
  default: () => '',
})
const prices = computed(() => parsePrices(priceCookie.value))

const loadError = computed(() => {
  if (error.value?.statusCode === 404)
    return 'O link está incompleto ou não vale mais. Abra de novo pela mensagem do WhatsApp.'
  return errorMessage(error.value, 'Verifique a conexão e tente novamente.')
})

watch(review, (value) => {
  if (value) marks.value = readReviewDraft(slug, orderNumber, value.itens ?? [])
})

function markOf(item: ReviewItem): Mark {
  return marks.value[item.id ?? 0] ?? {}
}
function suggestion(item: ReviewItem) {
  return prices.value.get(foundProductId(item, markOf(item)) ?? 0)
}
function setMark(item: ReviewItem, mark: Mark) {
  marks.value = { ...marks.value, [item.id ?? 0]: mark }
  submitError.value = ''
  saveReviewDraft(slug, orderNumber, marks.value)
}
function markRemainingFound() {
  for (const item of missing.value) setMark(item, { status: 'encontrado' })
}

async function finish() {
  if (submitting.value) return
  const first = missing.value[0]
  if (first) {
    showMissing.value = true
    submitError.value =
      missing.value.length === 1
        ? 'Falta marcar 1 item.'
        : `Falta marcar ${missing.value.length} itens.`
    document.querySelector<HTMLElement>(`[data-item="${first.id}"] input`)?.focus()
    return
  }
  submitting.value = true
  submitError.value = ''
  try {
    const { whatsappUrl } = await $fetch<components['schemas']['ConcluirConferenciaResponse']>(
      endpoint,
      {
        method: 'POST',
        query,
        body: {
          itens: items.value.map((item) => ({
            itemId: item.id,
            situacao: markOf(item).status,
            preco: markOf(item).price,
          })),
        },
      },
    )
    if (!whatsappUrl || !isSafeWhatsAppUrl(whatsappUrl)) throw new Error('Conversa inválida.')
    priceCookie.value = addPrices(
      priceCookie.value,
      items.value.flatMap((item) => {
        const productId = foundProductId(item, markOf(item))
        const price = markOf(item).price
        return productId && price ? [{ productId, price }] : []
      }),
    )
    await nextTick()
    window.location.assign(whatsappUrl)
  } catch (failure) {
    submitError.value = errorMessage(
      failure,
      'Não foi possível montar a resposta. Suas marcações continuam aqui; tente novamente.',
    )
    // O cliente mudou o pedido: mostra os itens novos, mantendo o que ainda vale.
    if ((failure as { statusCode?: number } | null)?.statusCode === 409) await refresh()
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <StorefrontSkeleton v-if="!review && loadStatus !== 'error'" />
  <ErrorState
    v-else-if="!review"
    class="mt-6"
    title="Não foi possível abrir o pedido"
    :description="loadError"
    @retry="refresh"
  />
  <div v-else class="space-y-4 pb-6">
    <header class="pt-5">
      <NuxtLink
        :to="`/${slug}`"
        class="eyebrow inline-flex min-h-11 items-center underline underline-offset-4"
        >{{ review.loja ?? 'Ver a loja' }}</NuxtLink
      >
      <h1 class="font-[var(--font-display)] text-2xl font-bold">
        Conferir pedido #{{ review.numero }}
      </h1>
      <p class="mt-1 break-words text-sm text-[var(--color-muted)]">
        {{ review.clienteNome }} · {{ review.tipo === 'retirada' ? 'Retirada' : 'Entrega' }}
      </p>
      <p v-if="review.observacao" class="mt-2 break-words text-sm">
        <strong>Observação:</strong> {{ review.observacao }}
      </p>
      <p class="mt-3 text-sm">
        Marque o que encontrou. No fim, o WhatsApp abre na conversa com o cliente, com a resposta
        pronta para enviar.
      </p>
    </header>

    <div class="flex flex-wrap items-center justify-between gap-2">
      <p class="text-sm font-bold" role="status" data-testid="conferencia-progresso">
        {{ items.length - missing.length }} de {{ items.length }} conferidos
      </p>
      <UiButton v-if="missing.length > 1" size="sm" variant="outline" @click="markRemainingFound"
        >Marcar os demais como encontrados</UiButton
      >
    </div>

    <ReviewItemCard
      v-for="item in items"
      :key="item.id"
      :item="item"
      :mark="markOf(item)"
      :suggested-price="suggestion(item)"
      :invalid="showMissing && !markOf(item).status"
      @change="setMark(item, $event)"
    />

    <UiCard v-if="total.priced" data-testid="conferencia-total">
      <div class="flex justify-between gap-3 text-lg font-bold">
        <span>{{ total.complete ? 'Total dos itens' : 'Total dos itens com preço' }}</span
        ><MoneyDisplay class="shrink-0" :value="total.total" />
      </div>
      <p v-if="review.tipo !== 'retirada'" class="mt-1 text-xs text-[var(--color-muted)]">
        Sem a taxa de entrega.
      </p>
    </UiCard>
    <p v-if="submitError" role="alert" class="text-sm font-bold text-[var(--color-danger)]">
      {{ submitError }}
    </p>
    <UiButton class="w-full" size="lg" :disabled="submitting" @click="finish"
      ><MessageCircleIcon :size="18" />Responder no WhatsApp</UiButton
    >
  </div>
</template>
