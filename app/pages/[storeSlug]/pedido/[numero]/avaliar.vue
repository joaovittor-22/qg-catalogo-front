<script setup lang="ts">
import { CircleCheckIcon } from '@lucide/vue'
import { errorMessage } from '~/features/billing/utils/errors'
import OrderHeader from '~/features/orders/components/OrderHeader.vue'
import StarPicker from '~/features/ratings/components/StarPicker.vue'
import StarRating from '~/features/ratings/components/StarRating.vue'
import { MAX_COMMENT, type OrderRating } from '~/features/ratings/ratings'
import StorefrontSkeleton from '~/features/storefront/components/StorefrontSkeleton.vue'

/** Aberta pelo link que a pessoa recebe quando o pedido é concluído; sem login, uma nota por pedido. */
definePageMeta({ layout: 'storefront' })
const route = useRoute()
const slug = String(route.params.storeSlug)
const orderNumber = String(route.params.numero).toUpperCase()
const endpoint = `/api/storefront/${encodeURIComponent(slug)}/orders/${encodeURIComponent(orderNumber)}/avaliacao`
const query = { a: typeof route.query.a === 'string' ? route.query.a : '' }

useHead({
  title: `Avaliar o pedido #${orderNumber} — ${BRAND}`,
  meta: [
    { name: 'robots', content: 'noindex' },
    // A chave está no endereço da página: não vai para nenhum outro site.
    { name: 'referrer', content: 'no-referrer' },
  ],
})

const {
  data: order,
  status,
  error,
  refresh,
} = useFetch<OrderRating>(endpoint, { query, server: false, lazy: true })
const stars = ref(0)
const comment = ref('')
const sending = ref(false)
const failure = ref('')
const loadError = computed(() =>
  error.value?.statusCode === 404
    ? 'O link está incompleto ou não vale mais. Abra de novo pela mensagem que você recebeu.'
    : 'Verifique a conexão e tente novamente.',
)

async function send() {
  failure.value = stars.value ? '' : 'Escolha de 1 a 5 estrelas.'
  if (failure.value) return
  sending.value = true
  try {
    order.value = await $fetch<OrderRating>(endpoint, {
      method: 'POST',
      query,
      body: { nota: stars.value, comentario: comment.value.trim() || undefined },
    })
    window.scrollTo({ top: 0 })
  } catch (reason) {
    failure.value = errorMessage(reason, 'Não deu para enviar agora. Tente de novo.')
  } finally {
    sending.value = false
  }
}
</script>

<template>
  <div>
    <OrderHeader
      eyebrow="Avaliar a compra"
      :title="`Pedido #${orderNumber}`"
      :home-to="`/${slug}`"
      :store-name="order?.loja"
      back-label="Ir para a loja"
      @back="navigateTo(`/${slug}`)"
    />
    <StorefrontSkeleton v-if="!order && status !== 'error'" class="mt-5" />
    <ErrorState
      v-else-if="!order"
      class="mt-5"
      title="Não deu para abrir a avaliação"
      :description="loadError"
      @retry="refresh"
    />
    <UiCard v-else-if="order.nota" class="mt-5 text-center" role="status" data-testid="avaliado">
      <CircleCheckIcon :size="40" class="mx-auto text-[var(--color-success)]" aria-hidden="true" />
      <h2 class="mt-3 font-[var(--font-display)] text-xl font-bold">Obrigado pela avaliação!</h2>
      <StarRating class="mt-3" :value="order.nota" :size="24" />
      <p v-if="order.comentario" class="mt-3 whitespace-pre-line break-words text-sm">
        {{ order.comentario }}
      </p>
      <NuxtLink :to="`/${slug}`" class="mt-5 block"
        ><UiButton class="w-full">Voltar para a loja</UiButton></NuxtLink
      >
    </UiCard>
    <form v-else class="mt-5" novalidate @submit.prevent="send">
      <UiCard class="space-y-5">
        <h2 class="font-[var(--font-display)] text-xl font-bold">
          Como foi a compra em {{ order.loja }}?
        </h2>
        <StarPicker v-model="stars" />
        <div>
          <label for="comentario" class="font-bold"
            >Comentário <span class="font-normal text-[var(--color-muted)]">(opcional)</span></label
          >
          <UiTextarea
            id="comentario"
            v-model="comment"
            class="mt-1"
            :maxlength="MAX_COMMENT"
            placeholder="O que foi bom e o que pode melhorar"
          />
          <p class="mt-1 text-right text-xs text-[var(--color-muted)]" aria-hidden="true">
            {{ comment.length }}/{{ MAX_COMMENT }}
          </p>
        </div>
        <p class="text-sm text-[var(--color-muted)]">
          A avaliação fica visível para quem visita a loja, com o nome {{ order.nome }}. Não escreva
          telefone nem endereço.
        </p>
        <p v-if="failure" role="alert" class="text-sm font-bold text-[var(--color-danger)]">
          {{ failure }}
        </p>
        <UiButton type="submit" size="lg" class="w-full" :disabled="sending">{{
          sending ? 'Enviando…' : 'Enviar avaliação'
        }}</UiButton>
      </UiCard>
    </form>
  </div>
</template>
