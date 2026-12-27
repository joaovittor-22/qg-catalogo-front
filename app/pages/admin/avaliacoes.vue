<script setup lang="ts">
import { EyeIcon, EyeOffIcon } from '@lucide/vue'
import { useAuth } from '~/features/auth/composables/useAuth'
import { errorMessage } from '~/features/billing/utils/errors'
import RatingSummary from '~/features/ratings/components/RatingSummary.vue'
import StarRating from '~/features/ratings/components/StarRating.vue'
import type { StoreRatings } from '~/features/ratings/ratings'
import { formatDate } from '~/utils/date'

type Rating = NonNullable<StoreRatings['itens']>[number]
definePageMeta({ layout: 'admin', middleware: 'auth' })
useHead({ title: `Avaliações — ${BRAND}` })

const { user } = useAuth()
const publicStore = computed(() => user.value?.tipoLoja === 'PUBLICA')
/** O atendente lê, mas não desliga nem tira do ar o que disseram do atendimento. */
const isOwner = computed(() => user.value?.papel !== 'ATENDENTE')
const page = ref(0)
const { data, status, error, refresh } = await useFetch<StoreRatings>('/api/admin/avaliacoes', {
  query: { pagina: page },
})
const busyId = ref<number>()
const failure = ref('')

const switching = ref(false)
async function setActive(active: boolean) {
  switching.value = true
  failure.value = ''
  try {
    await $fetch('/api/admin/avaliacoes/ativas', { method: 'PUT', body: { ativas: active } })
    await refresh()
  } catch (reason) {
    failure.value = errorMessage(reason, 'Não foi possível mudar agora. Tente de novo.')
  } finally {
    switching.value = false
  }
}

async function toggleComment(rating: Rating) {
  busyId.value = rating.id
  failure.value = ''
  try {
    await $fetch(`/api/admin/avaliacoes/${rating.id}`, {
      method: 'PATCH',
      body: { comentarioOculto: !rating.comentarioOculto },
    })
    await refresh()
  } catch (reason) {
    failure.value = errorMessage(reason, 'Não foi possível mudar o comentário. Tente de novo.')
  } finally {
    busyId.value = undefined
  }
}
</script>

<template>
  <div>
    <PageHeader
      eyebrow="Clientes"
      title="Avaliações"
      description="Quem compra recebe o link para avaliar quando o pedido é concluído. Vale uma nota por pedido confirmado."
    />
    <EmptyState
      v-if="publicStore"
      title="Loja pública não recebe avaliações"
      description="Ela só ajuda no pedido a outra loja, e quem vende e entrega é essa outra loja."
    />
    <AdminListSkeleton v-else-if="status === 'pending' && !data" />
    <ErrorState
      v-else-if="error"
      title="Não foi possível carregar as avaliações"
      @retry="refresh"
    />
    <template v-else-if="data">
      <UiCard class="mb-5 flex items-center justify-between gap-4">
        <div>
          <h2 id="receber-avaliacoes" class="font-bold">
            {{
              isOwner
                ? 'Receber avaliações'
                : data.ativas
                  ? 'Avaliações ligadas'
                  : 'Avaliações desligadas'
            }}
          </h2>
          <p class="mt-1 text-sm text-[var(--color-muted)]" role="status">
            {{
              data.ativas
                ? 'A nota e os comentários aparecem na loja, e o cliente recebe o link quando o pedido é concluído.'
                : 'Nada aparece na loja e nenhum link é enviado. O histórico está guardado e volta quando você ligar.'
            }}
          </p>
        </div>
        <UiSwitch
          v-if="isOwner"
          class="flex-none"
          aria-labelledby="receber-avaliacoes"
          :model-value="data.ativas"
          :disabled="switching"
          @update:model-value="setActive"
        />
      </UiCard>
      <p v-if="failure" role="alert" class="mb-3 text-sm font-bold text-[var(--color-danger)]">
        {{ failure }}
      </p>
      <EmptyState
        v-if="!data.total"
        title="Nenhuma avaliação ainda"
        description="Conclua um pedido: o cliente recebe o link por e-mail e, se não informou e-mail, você envia pelo WhatsApp na tela do pedido."
      />
      <div v-else class="grid items-start gap-5 xl:grid-cols-[22rem_1fr]">
        <UiCard>
          <RatingSummary :average="data.media" :total="data.total" :per-star="data.porNota" />
          <p class="mt-4 text-sm text-[var(--color-muted)]">
            {{
              isOwner
                ? 'Você pode ocultar um comentário ofensivo. A nota continua na média.'
                : 'Só o administrador da loja pode ocultar um comentário.'
            }}
          </p>
        </UiCard>
        <div class="space-y-3">
          <UiCard v-for="rating in data.itens" :key="rating.id" data-testid="avaliacao">
            <div class="flex flex-wrap items-center gap-x-3 gap-y-1">
              <StarRating :value="rating.nota ?? 0" />
              <strong>{{ rating.nome }}</strong>
              <span class="text-sm text-[var(--color-muted)]">{{
                formatDate(rating.criadaEm ?? '')
              }}</span>
              <NuxtLink
                :to="`/admin/pedidos/${rating.pedidoId}`"
                class="ml-auto inline-flex min-h-11 items-center text-sm font-bold text-[var(--color-primary)] underline underline-offset-2"
                >Pedido #{{ rating.numero }}</NuxtLink
              >
            </div>
            <template v-if="rating.comentario">
              <p
                class="mt-1 whitespace-pre-line break-words"
                :class="rating.comentarioOculto ? 'text-[var(--color-muted)]' : ''"
              >
                {{ rating.comentario }}
              </p>
              <div class="mt-2 flex flex-wrap items-center gap-3">
                <UiButton
                  v-if="isOwner"
                  size="sm"
                  variant="outline"
                  :disabled="busyId === rating.id"
                  @click="toggleComment(rating)"
                  ><component
                    :is="rating.comentarioOculto ? EyeIcon : EyeOffIcon"
                    :size="16"
                    aria-hidden="true"
                  />{{
                    rating.comentarioOculto ? 'Mostrar comentário' : 'Ocultar comentário'
                  }}</UiButton
                >
                <UiBadge v-if="rating.comentarioOculto">Oculto na loja</UiBadge>
              </div>
            </template>
          </UiCard>
          <div v-if="page || data.temMais" class="flex justify-between gap-3">
            <UiButton variant="outline" :disabled="!page" @click="page--">Mais novas</UiButton>
            <UiButton variant="outline" :disabled="!data.temMais" @click="page++"
              >Mais antigas</UiButton
            >
          </div>
        </div>
      </div>
    </template>
  </div>
</template>
